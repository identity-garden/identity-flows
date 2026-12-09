import type { AuthenticatedSession, IdToken } from "../model/AuthenticatedSession";
import type { AuthorizationCode } from "../model/AuthorizationResponse";
import type { AuthorizationTransaction } from "../../domain/AuthorizationTransaction";
import type { CodeVerifier } from "../../domain/CodeVerifier";

export interface AuthorizationServerGateway {
  authorizationUrl(transaction: AuthorizationTransaction): URL;
  exchangeCode(
    code: AuthorizationCode,
    verifier: CodeVerifier,
    transaction: AuthorizationTransaction,
  ): Promise<AuthenticatedSession>;
  endSessionUrl(idToken: IdToken): URL;
}
