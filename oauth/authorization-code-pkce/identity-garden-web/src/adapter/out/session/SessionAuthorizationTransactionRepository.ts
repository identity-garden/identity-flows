import { CodeChallenge } from "../../../domain/CodeChallenge";
import { CodeVerifier } from "../../../domain/CodeVerifier";
import { OAuthState } from "../../../domain/OAuthState";
import { OidcNonce } from "../../../domain/OidcNonce";
import { AuthorizationTransaction } from "../../../domain/AuthorizationTransaction";
import type { AuthorizationTransactionRepository } from "../../../application/repository/AuthorizationTransactionRepository";
import type { AuthorizationAttempt } from "../../../application/model/AuthorizationAttempt";
import type { AuthorizationTransactionDto } from "./dto/AuthorizationTransactionDto";

const STORAGE_KEY = "identity-garden.authorization-transaction";

export class SessionAuthorizationTransactionRepository implements AuthorizationTransactionRepository {
  save(attempt: AuthorizationAttempt): void {
    const { transaction } = attempt;
    const dto: AuthorizationTransactionDto = {
      state: transaction.state.value,
      nonce: transaction.nonce.value,
      verifier: transaction.verifier.value,
      challenge: transaction.challenge.value,
      exchangeDemonstration: attempt.exchangeDemonstration,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(dto));
  }

  find(): AuthorizationAttempt | null {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      return null;
    }

    const dto = authorizationTransactionDto(JSON.parse(stored));
    return {
      transaction: AuthorizationTransaction.restore(
        OAuthState.restore(dto.state),
        OidcNonce.restore(dto.nonce),
        CodeVerifier.restore(dto.verifier),
        CodeChallenge.restore(dto.challenge),
      ),
      exchangeDemonstration: dto.exchangeDemonstration,
    };
  }

  remove(): void {
    sessionStorage.removeItem(STORAGE_KEY);
  }
}

function authorizationTransactionDto(value: unknown): AuthorizationTransactionDto {
  if (!isRecord(value)
    || typeof value.state !== "string"
    || typeof value.nonce !== "string"
    || typeof value.verifier !== "string"
    || typeof value.challenge !== "string"
    || (value.exchangeDemonstration !== "correct"
      && value.exchangeDemonstration !== "deliberately-incorrect")) {
    throw new Error("Stored authorization transaction is invalid");
  }
  return {
    state: value.state,
    nonce: value.nonce,
    verifier: value.verifier,
    challenge: value.challenge,
    exchangeDemonstration: value.exchangeDemonstration,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
