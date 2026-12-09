import type { GrantedScopes } from "../../domain/OAuthScope";

export class AccessToken {
  constructor(readonly value: string) {
    if (value.length === 0) {
      throw new Error("Access token is missing");
    }
  }
}

export class IdToken {
  constructor(readonly value: string) {
    if (value.length === 0) {
      throw new Error("ID Token is missing");
    }
  }
}

export class SubjectIdentifier {
  constructor(readonly value: string) {
    if (value.length === 0) {
      throw new Error("ID Token subject is missing");
    }
  }
}

export class TokenLifetime {
  constructor(readonly seconds: number) {
    if (!Number.isFinite(seconds) || seconds <= 0) {
      throw new Error("Token lifetime must be a positive number");
    }
  }
}

export interface AuthenticatedSession {
  accessToken: AccessToken;
  idToken: IdToken;
  subject: SubjectIdentifier;
  lifetime: TokenLifetime;
  grantedScopes: GrantedScopes;
}
