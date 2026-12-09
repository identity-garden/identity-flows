import type { ExchangeDemonstration } from "../../../../application/model/AuthorizationAttempt";

export interface AuthorizationTransactionDto {
  state: string;
  nonce: string;
  verifier: string;
  challenge: string;
  exchangeDemonstration: ExchangeDemonstration;
}
