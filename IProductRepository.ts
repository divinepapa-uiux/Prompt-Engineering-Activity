import { Product } from "../../entities/Product";

export interface IProductRepository {
  getAll(): Promise<Product[]>;
  getById(id: string): Promise<Product | null>;
  save(product: Product): Promise<void>;
  updateStock(productId: string, newStock: number): Promise<void>;
  delete(id: string): Promise<void>;
}
