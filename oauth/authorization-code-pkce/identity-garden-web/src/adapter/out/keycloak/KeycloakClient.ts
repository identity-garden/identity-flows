import { createRemoteJWKSet, jwtVerify } from "jose";

import type { AuthorizationTransaction } from "../../../domain/AuthorizationTransaction";
import type { CodeVerifier } from "../../../domain/CodeVerifier";
import { GrantedScopes, type RequestedScopes } from "../../../domain/OAuthScope";
import type { TokenResponseDto, OAuthErrorDto } from "./dto/TokenResponseDto";
import {
  AccessToken,
  IdToken,
  SubjectIdentifier,
  TokenLifetime,
  type AuthenticatedSession,
} from "../../../application/model/AuthenticatedSession";
import type { AuthorizationCode } from "../../../application/model/AuthorizationResponse";
import type { AuthorizationServerGateway } from "../../../application/gateway/AuthorizationServerGateway";

export interface KeycloakClientConfiguration {
  issuer: string;
  clientId: string;
  redirectUri: string;
  requestedScopes: RequestedScopes;
}

export class AuthorizationCodeExchangeError extends Error {
  constructor(readonly oauthError: string, description?: string) {
    super(description === undefined ? oauthError : `${oauthError}: ${description}`);
  }
}

export class KeycloakClient implements AuthorizationServerGateway {
  private readonly jwks;

  constructor(private readonly configuration: KeycloakClientConfiguration) {
    this.jwks = createRemoteJWKSet(new URL(`${configuration.issuer}/protocol/openid-connect/certs`));
  }

  authorizationUrl(transaction: AuthorizationTransaction): URL {
    const url = new URL(`${this.configuration.issuer}/protocol/openid-connect/auth`);
    url.search = new URLSearchParams({
      response_type: "code",
      client_id: this.configuration.clientId,
      redirect_uri: this.configuration.redirectUri,
      scope: this.configuration.requestedScopes.serialize(),
      state: transaction.state.value,
      nonce: transaction.nonce.value,
      code_challenge: transaction.challenge.value,
      code_challenge_method: "S256",
    }).toString();
    return url;
  }

  endSessionUrl(idToken: IdToken): URL {
    const url = new URL(`${this.configuration.issuer}/protocol/openid-connect/logout`);
    url.search = new URLSearchParams({
      id_token_hint: idToken.value,
      post_logout_redirect_uri: new URL("/", this.configuration.redirectUri).toString(),
    }).toString();
    return url;
  }

  async exchangeCode(
    code: AuthorizationCode,
    verifier: CodeVerifier,
    transaction: AuthorizationTransaction,
  ): Promise<AuthenticatedSession> {
    const response = await fetch(`${this.configuration.issuer}/protocol/openid-connect/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: this.configuration.clientId,
        redirect_uri: this.configuration.redirectUri,
        code: code.value,
        code_verifier: verifier.value,
      }),
    });

    if (!response.ok) {
      const error = oauthErrorDto(await response.json());
      throw new AuthorizationCodeExchangeError(error.error, error.error_description);
    }

    const dto = tokenResponseDto(await response.json());
    if (dto.token_type.toLowerCase() !== "bearer") {
      throw new Error("Token response did not contain a Bearer access token");
    }

    const { payload } = await jwtVerify(dto.id_token, this.jwks, {
      issuer: this.configuration.issuer,
      audience: this.configuration.clientId,
      algorithms: ["RS256"],
    });
    if (!transaction.nonce.matches(payload.nonce)) {
      throw new Error("ID Token nonce does not match the authentication transaction");
    }
    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      throw new Error("ID Token subject is missing");
    }
    if (payload.azp !== undefined && payload.azp !== this.configuration.clientId) {
      throw new Error("ID Token authorized party does not match this client");
    }
    if (Array.isArray(payload.aud) && payload.aud.length !== 1) {
      throw new Error("ID Token contains an additional untrusted audience");
    }

    return {
      accessToken: new AccessToken(dto.access_token),
      idToken: new IdToken(dto.id_token),
      subject: new SubjectIdentifier(payload.sub),
      lifetime: new TokenLifetime(dto.expires_in),
      grantedScopes: GrantedScopes.fromTokenResponse(
        dto.scope,
        this.configuration.requestedScopes,
      ),
    };
  }
}

function tokenResponseDto(value: unknown): TokenResponseDto {
  if (!isRecord(value)
    || typeof value.access_token !== "string"
    || typeof value.id_token !== "string"
    || typeof value.token_type !== "string"
    || typeof value.expires_in !== "number"
    || (value.scope !== undefined && typeof value.scope !== "string")) {
    throw new Error("Authorization Server returned an invalid token response");
  }
  return {
    access_token: value.access_token,
    id_token: value.id_token,
    token_type: value.token_type,
    expires_in: value.expires_in,
    ...(value.scope === undefined ? {} : { scope: value.scope }),
  };
}

function oauthErrorDto(value: unknown): OAuthErrorDto {
  if (!isRecord(value)
    || typeof value.error !== "string"
    || (value.error_description !== undefined && typeof value.error_description !== "string")) {
    throw new Error("Authorization Server returned an invalid OAuth error response");
  }
  return {
    error: value.error,
    ...(value.error_description === undefined ? {} : { error_description: value.error_description }),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
