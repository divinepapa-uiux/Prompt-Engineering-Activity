import { Cart, CartDomain } from "../entities/Cart";
import { ProductDomain } from "../entities/Product";
import { User, UserDomain } from "../entities/User";
import { Transaction, TransactionDomain, TransactionItem } from "../entities/Transaction";
import { Delivery, DeliveryDomain } from "../entities/Delivery";
import { IProductRepository } from "./ports/IProductRepository";
import { ITransactionRepository } from "./ports/ITransactionRepository";
import { IDeliveryRepository } from "./ports/IDeliveryRepository";

export interface CheckoutRequest {
  cart: Cart;
  billingAddress: string;
  paymentMethod: "credit_card" | "digital_wallet" | "invoice";
  paymentDetails: string; // Plain token, account, or card string
  salesRepresentativeId?: string; // Opt
}

export class OrderCheckoutUseCase {
  constructor(
    private productRepo: IProductRepository,
    private transactionRepo: ITransactionRepository,
    private deliveryRepo: IDeliveryRepository
  ) {}

  /**
   * Orchestrates cart processing to completed transactions + delivery scheduling.
   * Defends against OWASP Top 10 by validating input on the server/service wrapper.
   */
  async execute(user: User, request: CheckoutRequest): Promise<{ transaction: Transaction; delivery: Delivery }> {
    // 1. Authorization: Enforce least privilege
    if (!UserDomain.canInitiateCheckout(user.role)) {
      throw new Error(`Security Exception: Access denied for role ${user.role} to place checkout events.`);
    }

    const { cart, billingAddress, paymentMethod, paymentDetails, salesRepresentativeId } = request;

    if (!cart.items || cart.items.length === 0) {
      throw new Error("Business Exception: Attempted to checkout an empty shopping cart.");
    }

    // 2. Input Integrity: Validate fields and sanitize address
    TransactionDomain.validateBillingInfo(billingAddress, paymentDetails);
    const cleanAddress = billingAddress.replace(/[<>]/g, "").trim(); // basic XSS defense

    // 3. Stock levels validations & allocation locks
    const transactionItems: TransactionItem[] = [];
    const productsToUpdate = [];

    for (const item of cart.items) {
      const liveProduct = await this.productRepo.getById(item.product.id);
      if (!liveProduct) {
        throw new Error(`Data Integrity Error: Product ${item.product.name} no longer exists in our catalog.`);
      }

      if (!ProductDomain.hasSufficientStock(liveProduct, item.quantity)) {
        throw new Error(
          `Inventory Exhaustion: Only ${liveProduct.stock} items of "${liveProduct.name}" are left. Please reduce cart quantities.`
        );
      }

      // Deduct inventory snapshot
      const updatedProduct = ProductDomain.deductStock(liveProduct, item.quantity);
      productsToUpdate.push(updatedProduct);

      // Record snapshotted billing stats to decouple catalog updates later
      transactionItems.push({
        productId: liveProduct.id,
        name: liveProduct.name,
        price: liveProduct.price,
        quantity: item.quantity,
        sku: liveProduct.sku,
      });
    }

    // Calculate totals on service layer securely
    const subtotal = CartDomain.getSubtotal(cart);
    const tax = CartDomain.getTax(cart);
    const shipping = CartDomain.getShippingFee(cart);
    const total = CartDomain.getTotal(cart);

    // Apply security measures: Mask payment identifiers
    const maskedDetails =
      paymentMethod === "credit_card"
        ? TransactionDomain.maskCardNumber(paymentDetails)
        : paymentDetails.length > 5
        ? `${paymentDetails.slice(0, 3)}••••@wallet`
        : "•••• Wallet Account";

    // 4. Commit operations to local gateways
    // Atomically update stocks (simulating full ACIDs)
    for (const p of productsToUpdate) {
      await this.productRepo.updateStock(p.id, p.stock);
    }

    const transactionId = `TX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const transaction: Transaction = {
      id: transactionId,
      items: transactionItems,
      subtotal,
      tax,
      shipping,
      total,
      clientId: user.role === "sales" ? cart.userId : user.id, // client id is inside cart
      clientDetails: {
        userId: user.role === "sales" ? cart.userId : user.id,
        fullName: user.role === "sales" ? "Represented Retail Client" : user.fullName,
        email: user.role === "sales" ? "assisted-buyer@client.com" : user.email,
        address: cleanAddress,
      },
      salesRepresentativeId: user.role === "sales" ? user.id : salesRepresentativeId,
      status: "completed",
      paymentMethod,
      maskedPaymentDetails: maskedDetails,
      createdAt: new Date().toISOString(),
      referenceId: TransactionDomain.generateReference(),
    };

    await this.transactionRepo.create(transaction);

    // 5. Generate Delivery Schedule Automatically
    const carriers = ["FedEx Express", "DHL Worldwide", "HyperLocal Express Courier"];
    const chosenCarrier = carriers[Math.floor(Math.random() * carriers.length)];
    const deliveryId = `DLV-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const estimatedDays = 2 + Math.floor(Math.random() * 3); // 2-4 business days estimation
    const estDate = new Date();
    estDate.setDate(estDate.getDate() + estimatedDays);

    const delivery: Delivery = {
      id: deliveryId,
      transactionId: transactionId,
      status: "processing",
      carrier: chosenCarrier,
      trackingNumber: DeliveryDomain.generateTrackingNumber(chosenCarrier),
      destinationAddress: cleanAddress,
      timeline: [
        {
          status: "processing",
          timestamp: new Date().toISOString(),
          location: "Central Warehouse Hub",
          note: "Order securely authorized, packed, and signed for courier allocation.",
        },
      ],
      estimatedDeliveryDate: estDate.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    await this.deliveryRepo.create(delivery);

    return { transaction, delivery };
  }
}
