import { Delivery, DeliveryDomain, DeliveryStatus } from "../entities/Delivery";
import { IDeliveryRepository } from "./ports/IDeliveryRepository";

export class DeliveryTrackingUseCase {
  constructor(private deliveryRepo: IDeliveryRepository) {}

  /**
   * Fetches latest state of a live package tracker.
   */
  async getStatusByTransactionId(transactionId: string): Promise<Delivery | null> {
    return await this.deliveryRepo.getByTransactionId(transactionId);
  }

  /**
   * Safe status trigger: transitions delivery forward.
   */
  async advanceDeliveryStatus(
    deliveryId: string,
    nextStatus: DeliveryStatus,
    location: string,
    note: string
  ): Promise<Delivery> {
    const delivery = await this.deliveryRepo.getById(deliveryId);
    if (!delivery) {
      throw new Error("Data Integrity Error: Delivery tracker ID was not found.");
    }

    const updated = DeliveryDomain.transitionStatus(delivery, nextStatus, location, note);
    await this.deliveryRepo.save(updated);
    return updated;
  }

  /**
   * Automatic simulation step for demo ease.
   */
  async simulateNextStep(deliveryId: string): Promise<Delivery> {
    const delivery = await this.deliveryRepo.getById(deliveryId);
    if (!delivery) {
      throw new Error("Delivery tracker ID not found");
    }

    let nextStatus: DeliveryStatus;
    let location = "";
    let note = "";

    switch (delivery.status) {
      case "processing":
        nextStatus = "shipped";
        location = "District Sorting Facility";
        note = "Consignment cleared customs and departed on line-haul container.";
        break;
      case "shipped":
        nextStatus = "out-for-delivery";
        location = "Metro Sorting Depot";
        note = "Package loaded onto delivery truck. Dispatch carrier contact: (+1) 855-9088.";
        break;
      case "out-for-delivery":
        nextStatus = "delivered";
        location = delivery.destinationAddress;
        note = "Parcel delivered successfully. Signed off by recipient. Transaction finalized.";
        break;
      default:
        return delivery; // Already delivered
    }

    const updated = DeliveryDomain.transitionStatus(delivery, nextStatus, location, note);
    await this.deliveryRepo.save(updated);
    return updated;
  }
}
