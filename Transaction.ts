export type TransactionStatus = "pending" | "completed" | "failed";

export interface TransactionItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  sku: string;
}

export interface ClientSnapshot {
  userId: string;
  fullName: string;
  email: string;
  address: string;
}

export interface Transaction {
  id: string;
  items: TransactionItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  clientId: string;
  clientDetails: ClientSnapshot;
  salesRepresentativeId?: string; // If placed by sales rep
  status: TransactionStatus;
  paymentMethod: "credit_card" | "digital_wallet" | "invoice";
  maskedPaymentDetails: string;
  createdAt: string;
  referenceId: string; // Unique security compliance transaction reference
}

export class TransactionDomain {
  /**
   * Generates a secure mock transaction reference string matching regulatory audits.
   */
  static generateReference(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let ref = "TX-";
    for (let i = 0; i < 8; i++) {
      ref += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return ref;
  }

  /**
   * Security Mandate (OWASP Audit): Mask sensitive credit cards safely.
   */
  static maskCardNumber(cardNumber: string): string {
    const rawDigits = cardNumber.replace(/\D/g, "");
    if (rawDigits.length < 4) return "****";
    const lastFour = rawDigits.substring(rawDigits.length - 4);
    return `•••• •••• •••• ${lastFour}`;
  }

  /**
   * Security constraints: validate billing inputs on the domain layer.
   */
  static validateBillingInfo(address: string, paymentDetails: string): boolean {
    if (!address || address.trim().length < 5) {
      throw new Error("A valid delivery address is required (minimum 5 characters).");
    }
    if (!paymentDetails || paymentDetails.trim().length < 4) {
      throw new Error("Invalid payment detail format.");
    }
    return true;
  }
}
