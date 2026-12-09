import type { AuthorizationTransaction } from "../../domain/AuthorizationTransaction";

export type ExchangeDemonstration = "correct" | "deliberately-incorrect";

export interface AuthorizationAttempt {
  transaction: AuthorizationTransaction;
  exchangeDemonstration: ExchangeDemonstration;
}
