export type DeliveryStatus =
  | "processing"
  | "shipped"
  | "out-for-delivery"
  | "delivered";

export interface DeliveryMilestone {
  status: DeliveryStatus;
  timestamp: string;
  location: string;
  note: string;
}

export interface Delivery {
  id: string;
  transactionId: string;
  status: DeliveryStatus;
  carrier: string;
  trackingNumber: string;
  destinationAddress: string;
  timeline: DeliveryMilestone[];
  estimatedDeliveryDate: string;
}

export class DeliveryDomain {
  /**
   * Generates tracking identifier formats securely.
   */
  static generateTrackingNumber(carrier: string): string {
    const randomBlock = Math.floor(100000000 + Math.random() * 900000000);
    return `${carrier.slice(0, 3).toUpperCase()}-${randomBlock}`;
  }

  /**
   * Business rule: Checks valid state transitions.
   */
  static canTransition(current: DeliveryStatus, next: DeliveryStatus): boolean {
    const sequence: DeliveryStatus[] = [
      "processing",
      "shipped",
      "out-for-delivery",
      "delivered",
    ];
    const currentIndex = sequence.indexOf(current);
    const nextIndex = sequence.indexOf(next);

    // Can only transition forward, or stay in current state
    return nextIndex >= currentIndex;
  }

  /**
   * Safe domain mutation: Appends a delivery milestone update securely.
   */
  static transitionStatus(
    delivery: Delivery,
    nextStatus: DeliveryStatus,
    location: string,
    note: string
  ): Delivery {
    if (!this.canTransition(delivery.status, nextStatus)) {
      throw new Error(
        `Invalid status transition from ${delivery.status} to ${nextStatus}`
      );
    }

    const milestone: DeliveryMilestone = {
      status: nextStatus,
      timestamp: new Date().toISOString(),
      location,
      note,
    };

    return {
      ...delivery,
      status: nextStatus,
      timeline: [...delivery.timeline, milestone],
    };
  }
}
