import { base64Url } from "./encoding";
import { CodeVerifier } from "./CodeVerifier";

export class CodeChallenge {
  private constructor(readonly value: string) {}

  static async from(verifier: CodeVerifier): Promise<CodeChallenge> {
    const input = new TextEncoder().encode(verifier.value);
    const digest = await crypto.subtle.digest("SHA-256", input);
    return new CodeChallenge(base64Url(new Uint8Array(digest)));
  }

  static restore(value: string): CodeChallenge {
    if (!/^[A-Za-z0-9_-]{43}$/u.test(value)) {
      throw new Error("Stored PKCE code challenge is invalid");
    }
    return new CodeChallenge(value);
  }
}
