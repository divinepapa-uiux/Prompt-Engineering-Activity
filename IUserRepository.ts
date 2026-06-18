import { User, UserRole } from "../../entities/User";

export interface IUserRepository {
  getCurrentUser(): Promise<User>;
  switchUserRole(role: UserRole): Promise<User>;
  getSimulatedUsers(): Promise<User[]>;
}
