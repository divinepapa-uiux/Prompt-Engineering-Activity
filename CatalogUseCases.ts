import { Product, ProductDomain } from "../entities/Product";
import { UserRole, UserDomain } from "../entities/User";
import { IProductRepository } from "./ports/IProductRepository";

export class CatalogUseCases {
  constructor(private productRepo: IProductRepository) {}

  /**
   * Retrieves products, supporting clean client filter parameters.
   */
  async browseProducts(category?: string, searchQuery?: string): Promise<Product[]> {
    let products = await this.productRepo.getAll();

    // Sanitization: Clean strings to counter injection patterns
    const cleanSearch = searchQuery?.trim().toLowerCase() || "";

    if (category && category !== "All") {
      products = products.filter((p) => p.category === category);
    }

    if (cleanSearch) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(cleanSearch) ||
          p.description.toLowerCase().includes(cleanSearch) ||
          p.sku.toLowerCase().includes(cleanSearch)
      );
    }

    return products;
  }

  /**
   * Adds or registers a custom product SKU (strictly authenticated for Seller roles).
   */
  async upsertProduct(role: UserRole, productData: Omit<Product, "id"> & { id?: string }): Promise<void> {
    if (!UserDomain.canManageCatalog(role)) {
      throw new Error("Unauthorized Access: Only sellers can modify product structures.");
    }

    // Secure validations
    if (!productData.name || productData.name.trim().length === 0) {
      throw new Error("Invalid Input: Product name matches empty patterns.");
    }
    if (!ProductDomain.isValidPrice(productData.price)) {
      throw new Error("Invalid Input: Negative or corrupted numeric pricing.");
    }
    if (!ProductDomain.isValidStock(productData.stock)) {
      throw new Error("Invalid Input: Invalid stock format.");
    }

    const targetProduct: Product = {
      id: productData.id || `PROD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: productData.name.trim(),
      description: (productData.description || "").trim(),
      price: productData.price,
      stock: productData.stock,
      category: productData.category || "General",
      imageUrl: productData.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
      sku: productData.sku || `SKU-${Math.floor(100000 + Math.random() * 900000)}`,
      rating: productData.rating || 4.5,
    };

    await this.productRepo.save(targetProduct);
  }

  /**
   * Removes item from marketplace catalog.
   */
  async removeProduct(role: UserRole, productId: string): Promise<void> {
    if (!UserDomain.canManageCatalog(role)) {
      throw new Error("Unauthorized Access: Only sellers are allowed to retract products.");
    }
    await this.productRepo.delete(productId);
  }
}
