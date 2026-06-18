/**
 * User Entity (Inner Core Domain)
 * Enforces role-based domains and privilege scopes.
 */
export type UserRole = "seller" | "client" | "sales";

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  fullName: string;
  region?: string;
  assignedSalesCode?: string;
}

export class UserDomain {
  /**
   * Enterprise Business Rule: Verifies if a role has access to administrative catalog updates.
   */
  static canManageCatalog(role: UserRole): boolean {
    return role === "seller";
  }

  /**
   * Enterprise Business Rule: Verifies if a role can place or assist in placing sales transactions.
   */
  static canInitiateCheckout(role: UserRole): boolean {
    return role === "client" || role === "sales";
  }

  /**
   * Enterprise Business Rule: Verifies if a role can monitor operational sales team pipelines.
   */
  static canViewSalesPipeline(role: UserRole): boolean {
    return role === "sales" || role === "seller";
  }
}
