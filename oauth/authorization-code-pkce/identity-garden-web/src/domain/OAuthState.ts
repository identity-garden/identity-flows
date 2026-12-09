import { randomBase64Url } from "./encoding";

export class OAuthState {
  private constructor(readonly value: string) {}

  static generate(): OAuthState {
    return new OAuthState(randomBase64Url());
  }

  static restore(value: string): OAuthState {
    if (value.length < 32) {
      throw new Error("Stored OAuth state is invalid");
    }
    return new OAuthState(value);
  }

  matches(candidate: string): boolean {
    return this.value === candidate;
  }
}
