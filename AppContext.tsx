import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "../../core/entities/User";
import { Product } from "../../core/entities/Product";
import { Cart, CartDomain } from "../../core/entities/Cart";
import { Transaction } from "../../core/entities/Transaction";
import { Delivery } from "../../core/entities/Delivery";

import {
  LocalStorageProductRepository,
  LocalStorageUserRepository,
  LocalStorageTransactionRepository,
  LocalStorageDeliveryRepository,
} from "../gateways/LocalStorageRepositories";

import { CatalogUseCases } from "../../core/usecases/CatalogUseCases";
import { OrderCheckoutUseCase } from "../../core/usecases/OrderCheckoutUseCase";
import { DeliveryTrackingUseCase } from "../../core/usecases/DeliveryTrackingUseCase";

// Inject Gateways & Repositories once
const productRepo = new LocalStorageProductRepository();
const userRepo = new LocalStorageUserRepository();
const transactionRepo = new LocalStorageTransactionRepository();
const deliveryRepo = new LocalStorageDeliveryRepository();

// Inject Use Cases
const catalogUseCases = new CatalogUseCases(productRepo);
const checkoutUseCase = new OrderCheckoutUseCase(productRepo, transactionRepo, deliveryRepo);
const deliveryUseCase = new DeliveryTrackingUseCase(deliveryRepo);

interface AppContextType {
  currentUser: User | null;
  simulatedUsers: User[];
  products: Product[];
  categories: string[];
  cart: Cart;
  transactions: Transaction[];
  deliveries: Delivery[];
  activeDelivery: Delivery | null;
  filterCategory: string;
  filterSearch: string;
  error: string | null;
  success: string | null;
  loading: boolean;

  setFilterCategory: (category: string) => void;
  setFilterSearch: (search: string) => void;
  switchRole: (role: UserRole) => Promise<void>;
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  checkout: (
    billingAddress: string,
    paymentMethod: "credit_card" | "digital_wallet" | "invoice",
    paymentDetails: string,
    salesRepresentativeId?: string
  ) => Promise<boolean>;
  upsertProduct: (productData: Omit<Product, "id"> & { id?: string }) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  trackTransactionDelivery: (transactionId: string) => Promise<void>;
  advanceDelivery: (deliveryId: string) => Promise<void>;
  clearAlerts: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [simulatedUsers, setSimulatedUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [cart, setCart] = useState<Cart>({ items: [], userId: "" });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [activeDelivery, setActiveDelivery] = useState<Delivery | null>(null);

  // Filter terms
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [filterSearch, setFilterSearch] = useState<string>("");

  // Alert State Management (OWASP safe)
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Load Initial Context States
  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const user = await userRepo.getCurrentUser();
        const availableUsers = await userRepo.getSimulatedUsers();
        setCurrentUser(user);
        setSimulatedUsers(availableUsers);

        // Fetch products, calculate categories
        const rawProducts = await productRepo.getAll();
        setProducts(rawProducts);
        const uniqueCategories = ["All", ...Array.from(new Set(rawProducts.map((p) => p.category)))];
        setCategories(uniqueCategories);

        // Load specific user operations
        setCart({ items: [], userId: user.id });
        await reloadData(user);
      } catch (err) {
        handleSecureError(err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // Reload filtered items whenever categorizations shift
  useEffect(() => {
    async function scanCatalog() {
      try {
        const results = await catalogUseCases.browseProducts(filterCategory, filterSearch);
        setProducts(results);
      } catch (err) {
        handleSecureError(err);
      }
    }
    scanCatalog();
  }, [filterCategory, filterSearch]);

  const clearAlerts = () => {
    setError(null);
    setSuccess(null);
  };

  /**
   * Refreshes catalogs, transactions, and delivery states based on role configurations
   */
  async function reloadData(user: User) {
    try {
      const prods = await productRepo.getAll();
      setProducts(prods);

      const allTrans = await transactionRepo.getAll();
      const allShps = await deliveryRepo.getAll();

      if (user.role === "seller") {
        setTransactions(allTrans);
        setDeliveries(allShps);
      } else if (user.role === "sales") {
        const repTrans = await transactionRepo.getBySalesRepresentativeId(user.id);
        const transIds = repTrans.map((t) => t.id);
        setTransactions(repTrans);
        setDeliveries(allShps.filter((s) => transIds.includes(s.transactionId)));
      } else {
        // Buyer client
        const clientTrans = await transactionRepo.getByClientId(user.id);
        const transIds = clientTrans.map((t) => t.id);
        setTransactions(clientTrans);
        setDeliveries(allShps.filter((s) => transIds.includes(s.transactionId)));
      }
    } catch (err) {
      handleSecureError(err);
    }
  }

  /**
   * OWASP compliance: fail-secure logging and cleaning.
   * Keeps raw stack traces and backend anomalies out of end-user views.
   */
  function handleSecureError(err: unknown) {
    console.error("[Logged Audit Error Code SEC-ERR-X01]:", err);
    if (err instanceof Error) {
      setError(err.message);
    } else {
      setError("An unexpected security or domain anomaly was locked. Operation aborted safely.");
    }
  }

  const switchRole = async (role: UserRole) => {
    try {
      setLoading(true);
      clearAlerts();
      const user = await userRepo.switchUserRole(role);
      setCurrentUser(user);
      setActiveDelivery(null);
      // Re-initialize cart
      setCart({ items: [], userId: user.id });
      await reloadData(user);
      setSuccess(`Context switched: Logged in securely as ${user.fullName}`);
    } catch (err) {
      handleSecureError(err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product: Product, quantity: number) => {
    try {
      clearAlerts();
      const nextCart = CartDomain.addItem(cart, product, quantity);
      setCart(nextCart);
      setSuccess(`Added ${quantity} x ${product.name} to your cart.`);
    } catch (err) {
      handleSecureError(err);
    }
  };

  const removeFromCart = (productId: string) => {
    try {
      clearAlerts();
      const nextCart = CartDomain.removeItem(cart, productId);
      setCart(nextCart);
      setSuccess("Item removed from cart.");
    } catch (err) {
      handleSecureError(err);
    }
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    try {
      clearAlerts();
      const nextCart = CartDomain.updateQuantity(cart, productId, quantity);
      setCart(nextCart);
    } catch (err) {
      handleSecureError(err);
    }
  };

  const checkout = async (
    billingAddress: string,
    paymentMethod: "credit_card" | "digital_wallet" | "invoice",
    paymentDetails: string,
    salesRepresentativeId?: string
  ): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      setLoading(true);
      clearAlerts();

      const result = await checkoutUseCase.execute(currentUser, {
        cart,
        billingAddress,
        paymentMethod,
        paymentDetails,
        salesRepresentativeId,
      });

      // Clear Cart on accomplishment
      setCart({ items: [], userId: currentUser.id });
      await reloadData(currentUser);
      setActiveDelivery(result.delivery);

      setSuccess(`Transaction finalized securely! Code: ${result.transaction.referenceId}`);
      return true;
    } catch (err) {
      handleSecureError(err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const upsertProduct = async (productData: Omit<Product, "id"> & { id?: string }) => {
    if (!currentUser) return;
    try {
      setLoading(true);
      clearAlerts();
      await catalogUseCases.upsertProduct(currentUser.role, productData);
      await reloadData(currentUser);
      setSuccess(`Product settings saved successfully.`);
    } catch (err) {
      handleSecureError(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!currentUser) return;
    try {
      setLoading(true);
      clearAlerts();
      await catalogUseCases.removeProduct(currentUser.role, productId);
      await reloadData(currentUser);
      setSuccess("Product deprecated and removed from catalog.");
    } catch (err) {
      handleSecureError(err);
    } finally {
      setLoading(false);
    }
  };

  const trackTransactionDelivery = async (transactionId: string) => {
    try {
      clearAlerts();
      const delivery = await deliveryUseCase.getStatusByTransactionId(transactionId);
      if (!delivery) {
        setError("Delivery dispatcher logs are empty or pending packing approval.");
        return;
      }
      setActiveDelivery(delivery);
    } catch (err) {
      handleSecureError(err);
    }
  };

  const advanceDelivery = async (deliveryId: string) => {
    try {
      clearAlerts();
      const updated = await deliveryUseCase.simulateNextStep(deliveryId);
      setActiveDelivery(updated);
      if (currentUser) {
        await reloadData(currentUser);
      }
      setSuccess(`Shipment advanced safely: Current state is ${updated.status.toUpperCase()}`);
    } catch (err) {
      handleSecureError(err);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        simulatedUsers,
        products,
        categories,
        cart,
        transactions,
        deliveries,
        activeDelivery,
        filterCategory,
        filterSearch,
        error,
        success,
        loading,
        setFilterCategory,
        setFilterSearch,
        switchRole,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        checkout,
        upsertProduct,
        deleteProduct,
        trackTransactionDelivery,
        advanceDelivery,
        clearAlerts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be evaluated within an AppProvider.");
  }
  return context;
};
