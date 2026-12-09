import type { AuthorizationAttempt } from "../model/AuthorizationAttempt";

export interface AuthorizationTransactionRepository {
  save(attempt: AuthorizationAttempt): void;
  find(): AuthorizationAttempt | null;
  remove(): void;
}
