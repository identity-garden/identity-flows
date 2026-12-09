import { OAuthState } from "../../domain/OAuthState";

export class AuthorizationCode {
  constructor(readonly value: string) {
    if (value.length === 0) {
      throw new Error("Authorization code is missing");
    }
  }
}

export class AuthorizationResponseIssuer {
  constructor(readonly value: string) {
    if (value.length === 0) {
      throw new Error("Authorization response issuer is missing");
    }
  }
}

export type AuthorizationResponse =
  | {
      outcome: "success";
      code: AuthorizationCode;
      state: OAuthState;
      issuer: AuthorizationResponseIssuer;
    }
  | {
      outcome: "error";
      error: string;
      description?: string;
      state: OAuthState;
      issuer: AuthorizationResponseIssuer;
    };
