import { Product, ProductDomain } from "./Product";

/**
 * Cart Item Entity
 */
export interface CartItem {
  product: Product;
  quantity: number;
}

/**
 * Cart Domain Object
 */
export interface Cart {
  items: CartItem[];
  userId: string;
}

export class CartDomain {
  static TAX_RATE = 0.12; // 12% standard sales tax
  static FREE_SHIPPING_THRESHOLD = 150; // $150 threshold for free courier transport
  static STANDARD_SHIPPING_FEE = 15;

  /**
   * Enterprise Business Rule: Calculates cart item subtotal.
   */
  static getItemSubtotal(item: CartItem): number {
    return Number((item.product.price * item.quantity).toFixed(2));
  }

  /**
   * Enterprise Business Rule: Calculates subtotal of all items.
   */
  static getSubtotal(cart: Cart): number {
    return Number(
      cart.items
        .reduce((sum, item) => sum + this.getItemSubtotal(item), 0)
        .toFixed(2)
    );
  }

  /**
   * Enterprise Business Rule: Calculates shipping charges.
   */
  static getShippingFee(cart: Cart): number {
    const subtotal = this.getSubtotal(cart);
    if (subtotal === 0) return 0;
    return subtotal >= this.FREE_SHIPPING_THRESHOLD ? 0 : this.STANDARD_SHIPPING_FEE;
  }

  /**
   * Enterprise Business Rule: Calculates tax values.
   */
  static getTax(cart: Cart): number {
    const subtotal = this.getSubtotal(cart);
    return Number((subtotal * this.TAX_RATE).toFixed(2));
  }

  /**
   * Enterprise Business Rule: Calculates ultimate total figure.
   */
  static getTotal(cart: Cart): number {
    const subtotal = this.getSubtotal(cart);
    const shipping = this.getShippingFee(cart);
    const tax = this.getTax(cart);
    return Number((subtotal + shipping + tax).toFixed(2));
  }

  /**
   * Safe operational manipulation: add product ensuring stock validation constraints.
   */
  static addItem(cart: Cart, product: Product, quantity: number): Cart {
    const existingIndex = cart.items.findIndex(
      (item) => item.product.id === product.id
    );

    let newItems = [...cart.items];
    const currentQuantityInCart =
      existingIndex > -1 ? cart.items[existingIndex].quantity : 0;
    const targetQuantity = currentQuantityInCart + quantity;

    if (!ProductDomain.hasSufficientStock(product, targetQuantity)) {
      throw new Error(`Insufficient inventory: Only ${product.stock} items left in stock.`);
    }

    if (existingIndex > -1) {
      newItems[existingIndex] = {
        ...newItems[existingIndex],
        quantity: targetQuantity,
      };
    } else {
      newItems.push({ product, quantity });
    }

    return { ...cart, items: newItems };
  }

  /**
   * Safe operational manipulation: remove/decrease item.
   */
  static removeItem(cart: Cart, productId: string): Cart {
    const newItems = cart.items.filter((item) => item.product.id !== productId);
    return { ...cart, items: newItems };
  }

  /**
   * Safe operational manipulation: update specific quantity.
   */
  static updateQuantity(cart: Cart, productId: string, quantity: number): Cart {
    if (quantity <= 0) {
      return this.removeItem(cart, productId);
    }

    const item = cart.items.find((i) => i.product.id === productId);
    if (!item) return cart;

    if (!ProductDomain.hasSufficientStock(item.product, quantity)) {
      throw new Error(`Cannot set quantity to ${quantity}. Only ${item.product.stock} available.`);
    }

    const newItems = cart.items.map((i) =>
      i.product.id === productId ? { ...i, quantity } : i
    );

    return { ...cart, items: newItems };
  }
}
