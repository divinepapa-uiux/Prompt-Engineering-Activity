/**
 * Product Entity (Inner Core Domain)
 * Enforces enterprise-wide business rules for catalog products.
 */
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
  sku: string;
  rating?: number;
}

export class ProductDomain {
  /**
   * Enterprise Business Rule: Verifies inventory availability.
   */
  static hasSufficientStock(product: Product, quantity: number): boolean {
    return product.stock >= quantity && quantity > 0;
  }

  /**
   * Enterprise Business Rule: Validates price integrity (OWASP and general fiscal rules).
   */
  static isValidPrice(price: number): boolean {
    return price >= 0 && !isNaN(price) && isFinite(price);
  }

  /**
   * Enterprise Business Rule: Validates stock ranges.
   */
  static isValidStock(stock: number): boolean {
    return stock >= 0 && Number.isInteger(stock);
  }

  /**
   * Deducts stock safely returning a new product instance inside a transaction context.
   */
  static deductStock(product: Product, quantity: number): Product {
    if (!this.hasSufficientStock(product, quantity)) {
      throw new Error(`Insufficient stock for product sku: ${product.sku}`);
    }
    return {
      ...product,
      stock: product.stock - quantity,
    };
  }

  /**
   * Restocks stock safely.
   */
  static addStock(product: Product, quantity: number): Product {
    if (quantity <= 0) {
      throw new Error("Restock quantity must be positive");
    }
    return {
      ...product,
      stock: product.stock + quantity,
    };
  }
}
