import { randomBase64Url } from "./encoding";

export class OidcNonce {
  private constructor(readonly value: string) {}

  static generate(): OidcNonce {
    return new OidcNonce(randomBase64Url());
  }

  static restore(value: string): OidcNonce {
    if (value.length < 32) {
      throw new Error("Stored OIDC nonce is invalid");
    }
    return new OidcNonce(value);
  }

  matches(candidate: unknown): boolean {
    return typeof candidate === "string" && this.value === candidate;
  }
}
