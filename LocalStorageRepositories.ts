import { Product } from "../../core/entities/Product";
import { User, UserRole } from "../../core/entities/User";
import { Transaction } from "../../core/entities/Transaction";
import { Delivery } from "../../core/entities/Delivery";

import { IProductRepository } from "../../core/usecases/ports/IProductRepository";
import { IUserRepository } from "../../core/usecases/ports/IUserRepository";
import { ITransactionRepository } from "../../core/usecases/ports/ITransactionRepository";
import { IDeliveryRepository } from "../../core/usecases/ports/IDeliveryRepository";

// Seed Data definition
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "PROD-1",
    name: "Architect Keyboard Pro",
    description: "Compact 75% mechanical computer keyboard with tactile switches, premium walnut frame, and dual-mode wireless connectivity.",
    price: 189.99,
    stock: 14,
    category: "Hardware",
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60",
    sku: "SKU-ARCH-89",
    rating: 4.8,
  },
  {
    id: "PROD-2",
    name: "Quantum Sound Headphones",
    description: "Active high fidelity hybrid noise canceling headphones designed with real bamboo shells and ultra-soft memory foam ear pads.",
    price: 329.50,
    stock: 8,
    category: "Audio",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
    sku: "SKU-QNTM-21",
    rating: 4.9,
  },
  {
    id: "PROD-3",
    name: "Ergonomic Desk Mat (Slate)",
    description: "Anti-slip desk mat stitched with Australian felt wool. Naturally water-repellent, heat insulating, and mouse-optimized surface.",
    price: 49.00,
    stock: 25,
    category: "Office Essentials",
    imageUrl: "https://images.unsplash.com/photo-1632292224971-0d45778bd364?w=500&auto=format&fit=crop&q=60",
    sku: "SKU-SLTE-DESK",
    rating: 4.6,
  },
  {
    id: "PROD-4",
    name: "Aero Core Water Flask",
    description: "Double-walled vacuum-sealed premium grade titanium drinking thermos bottle. Feathery light yet structurally indestructible.",
    price: 75.00,
    stock: 3,
    category: "Lifestyle",
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=60",
    sku: "SKU-AERO-CORE",
    rating: 4.7,
  },
  {
    id: "PROD-5",
    name: "Aether Premium Backpack",
    description: "Minimalist waterproof urban commuter carrying backpack with padded modular pockets for 16-inch workstation electronics.",
    price: 145.00,
    stock: 18,
    category: "Lifestyle",
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60",
    sku: "SKU-AETH-PCK",
    rating: 4.5,
  }
];

const DEFAULT_USERS: User[] = [
  {
    id: "USER-SELLER",
    username: "sarah_seller",
    email: "sarah@apex-store.com",
    role: "seller",
    fullName: "Sarah Jenkins (Chief Seller/Owner)",
  },
  {
    id: "USER-SALES",
    username: "robert_sales",
    email: "robert.m@apex-sales.co",
    role: "sales",
    fullName: "Robert Miller (Enterprise Sales Pro)",
    assignedSalesCode: "REP-9008",
  },
  {
    id: "USER-CLIENT",
    username: "david_buyer",
    email: "david_buyer7@outlook.com",
    role: "client",
    fullName: "David Sterling (Platinum Purchaser)",
    region: "North America (Metro Hub)",
  }
];

export class LocalStorageProductRepository implements IProductRepository {
  private key = "sales_delivery_products";

  constructor() {
    if (!localStorage.getItem(this.key)) {
      localStorage.setItem(this.key, JSON.stringify(DEFAULT_PRODUCTS));
    }
  }

  async getAll(): Promise<Product[]> {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : [];
  }

  async getById(id: string): Promise<Product | null> {
    const list = await this.getAll();
    return list.find((p) => p.id === id) || null;
  }

  async save(product: Product): Promise<void> {
    const list = await this.getAll();
    const existingIndex = list.findIndex((p) => p.id === product.id);
    if (existingIndex > -1) {
      list[existingIndex] = product;
    } else {
      list.push(product);
    }
    localStorage.setItem(this.key, JSON.stringify(list));
  }

  async updateStock(productId: string, newStock: number): Promise<void> {
    const list = await this.getAll();
    const item = list.find((p) => p.id === productId);
    if (item) {
      item.stock = newStock;
      localStorage.setItem(this.key, JSON.stringify(list));
    }
  }

  async delete(id: string): Promise<void> {
    const list = await this.getAll();
    const updated = list.filter((p) => p.id !== id);
    localStorage.setItem(this.key, JSON.stringify(updated));
  }
}

export class LocalStorageUserRepository implements IUserRepository {
  private currentUserKey = "sales_delivery_current_user";
  private usersKey = "sales_delivery_users";

  constructor() {
    if (!localStorage.getItem(this.usersKey)) {
      localStorage.setItem(this.usersKey, JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem(this.currentUserKey)) {
      localStorage.setItem(this.currentUserKey, JSON.stringify(DEFAULT_USERS[2])); // default client view
    }
  }

  async getCurrentUser(): Promise<User> {
    const userJson = localStorage.getItem(this.currentUserKey);
    return userJson ? JSON.parse(userJson) : DEFAULT_USERS[2];
  }

  async getSimulatedUsers(): Promise<User[]> {
    const data = localStorage.getItem(this.usersKey);
    return data ? JSON.parse(data) : [];
  }

  async switchUserRole(role: UserRole): Promise<User> {
    const users = await this.getSimulatedUsers();
    const match = users.find((u) => u.role === role);
    if (!match) {
      throw new Error(`Mock User for role: ${role} was not found.`);
    }
    localStorage.setItem(this.currentUserKey, JSON.stringify(match));
    return match;
  }
}

export class LocalStorageTransactionRepository implements ITransactionRepository {
  private key = "sales_delivery_transactions";

  async getAll(): Promise<Transaction[]> {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : [];
  }

  async getById(id: string): Promise<Transaction | null> {
    const list = await this.getAll();
    return list.find((t) => t.id === id) || null;
  }

  async getByClientId(clientId: string): Promise<Transaction[]> {
    const list = await this.getAll();
    return list.filter((t) => t.clientId === clientId);
  }

  async getBySalesRepresentativeId(repId: string): Promise<Transaction[]> {
    const list = await this.getAll();
    return list.filter((t) => t.salesRepresentativeId === repId);
  }

  async create(transaction: Transaction): Promise<void> {
    const list = await this.getAll();
    list.unshift(transaction); // standard reverse-chronological order
    localStorage.setItem(this.key, JSON.stringify(list));
  }
}

export class LocalStorageDeliveryRepository implements IDeliveryRepository {
  private key = "sales_delivery_shipments";

  async getAll(): Promise<Delivery[]> {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : [];
  }

  async getById(id: string): Promise<Delivery | null> {
    const list = await this.getAll();
    return list.find((d) => d.id === id) || null;
  }

  async getByTransactionId(transactionId: string): Promise<Delivery | null> {
    const list = await this.getAll();
    return list.find((d) => d.transactionId === transactionId) || null;
  }

  async create(delivery: Delivery): Promise<void> {
    const list = await this.getAll();
    list.unshift(delivery);
    localStorage.setItem(this.key, JSON.stringify(list));
  }

  async save(delivery: Delivery): Promise<void> {
    const list = await this.getAll();
    const idx = list.findIndex((d) => d.id === delivery.id);
    if (idx > -1) {
      list[idx] = delivery;
    } else {
      list.push(delivery);
    }
    localStorage.setItem(this.key, JSON.stringify(list));
  }
}
