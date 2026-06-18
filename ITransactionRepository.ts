import { Transaction } from "../../entities/Transaction";

export interface ITransactionRepository {
  create(transaction: Transaction): Promise<void>;
  getAll(): Promise<Transaction[]>;
  getById(id: string): Promise<Transaction | null>;
  getByClientId(clientId: string): Promise<Transaction[]>;
  getBySalesRepresentativeId(repId: string): Promise<Transaction[]>;
}
