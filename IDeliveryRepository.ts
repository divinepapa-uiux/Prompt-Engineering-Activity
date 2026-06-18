import { Delivery } from "../../entities/Delivery";

export interface IDeliveryRepository {
  create(delivery: Delivery): Promise<void>;
  getAll(): Promise<Delivery[]>;
  getByTransactionId(transactionId: string): Promise<Delivery | null>;
  getById(id: string): Promise<Delivery | null>;
  save(delivery: Delivery): Promise<void>;
}
