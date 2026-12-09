import { CodeChallenge } from "./CodeChallenge";
import { CodeVerifier } from "./CodeVerifier";
import { OAuthState } from "./OAuthState";
import { OidcNonce } from "./OidcNonce";

export class AuthorizationTransaction {
  private constructor(
    readonly state: OAuthState,
    readonly nonce: OidcNonce,
    readonly verifier: CodeVerifier,
    readonly challenge: CodeChallenge,
  ) {}

  static async start(): Promise<AuthorizationTransaction> {
    const verifier = CodeVerifier.generate();
    return new AuthorizationTransaction(
      OAuthState.generate(),
      OidcNonce.generate(),
      verifier,
      await CodeChallenge.from(verifier),
    );
  }

  static restore(
    state: OAuthState,
    nonce: OidcNonce,
    verifier: CodeVerifier,
    challenge: CodeChallenge,
  ): AuthorizationTransaction {
    return new AuthorizationTransaction(state, nonce, verifier, challenge);
  }
}
