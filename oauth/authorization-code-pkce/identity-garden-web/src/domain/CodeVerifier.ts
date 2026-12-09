import { randomBase64Url } from "./encoding";

export class CodeVerifier {
  private constructor(readonly value: string) {}

  static generate(): CodeVerifier {
    return new CodeVerifier(randomBase64Url());
  }

  static restore(value: string): CodeVerifier {
    if (!/^[A-Za-z0-9._~-]{43,128}$/u.test(value)) {
      throw new Error("Stored PKCE code verifier is invalid");
    }
    return new CodeVerifier(value);
  }
}
