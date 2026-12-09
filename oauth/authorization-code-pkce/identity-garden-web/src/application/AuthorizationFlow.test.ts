import { describe, expect, it, vi } from "vitest";

import type { AuthorizationServerGateway } from "./gateway/AuthorizationServerGateway";
import type { CalendarGateway } from "./gateway/CalendarGateway";
import type { AuthorizationTransactionRepository } from "./repository/AuthorizationTransactionRepository";
import { AuthorizationFlow } from "./AuthorizationFlow";
import { AuthorizationTransaction } from "../domain/AuthorizationTransaction";
import { AccessToken, IdToken, SubjectIdentifier, TokenLifetime } from "./model/AuthenticatedSession";
import { GrantedScopes, OAuthScope } from "../domain/OAuthScope";
import { OAuthState } from "../domain/OAuthState";
import { AuthorizationCode, AuthorizationResponseIssuer, type AuthorizationResponse } from "./model/AuthorizationResponse";

const ISSUER = "http://localhost:8080/realms/identity-garden";

describe("AuthorizationFlow", () => {
  it("rejects a callback from another browser transaction before code exchange", async () => {
    const transaction = await AuthorizationTransaction.start();
    const authorizationServer = authorizationServerFake();
    const flow = new AuthorizationFlow(
      authorizationServer,
      calendarFake(),
      transactionRepositoryFake(transaction),
      ISSUER,
      OAuthScope.of("calendar.read"),
    );

    await expect(flow.complete(callbackResponse("different-state".repeat(3))))
      .rejects.toThrow("state does not match");
    expect(authorizationServer.exchangeCode).not.toHaveBeenCalled();
  });

  it("rejects an error callback from another browser transaction", async () => {
    const transaction = await AuthorizationTransaction.start();
    const authorizationServer = authorizationServerFake();
    const flow = new AuthorizationFlow(
      authorizationServer,
      calendarFake(),
      transactionRepositoryFake(transaction),
      ISSUER,
      OAuthScope.of("calendar.read"),
    );

    await expect(flow.complete({
      outcome: "error",
      error: "access_denied",
      state: OAuthState.restore("different-state".repeat(3)),
      issuer: new AuthorizationResponseIssuer(ISSUER),
    })).rejects.toThrow("state does not match");
  });

  it("exchanges the code and calls Calendar API after callback validation", async () => {
    const transaction = await AuthorizationTransaction.start();
    const authorizationServer = authorizationServerFake();
    const calendar = calendarFake();
    const flow = new AuthorizationFlow(
      authorizationServer,
      calendar,
      transactionRepositoryFake(transaction),
      ISSUER,
      OAuthScope.of("calendar.read"),
    );

    const completed = await flow.complete(callbackResponse(transaction.state.value));

    expect(completed.subject.value).toBe("garden-user-id");
    expect(authorizationServer.exchangeCode).toHaveBeenCalledOnce();
    expect(calendar.entries).toHaveBeenCalledOnce();
  });

  it("does not call Calendar API when the required scope was not granted", async () => {
    const transaction = await AuthorizationTransaction.start();
    const authorizationServer = authorizationServerFake(GrantedScopes.of("openid"));
    const calendar = calendarFake();
    const flow = new AuthorizationFlow(
      authorizationServer,
      calendar,
      transactionRepositoryFake(transaction),
      ISSUER,
      OAuthScope.of("calendar.read"),
    );

    await expect(flow.complete(callbackResponse(transaction.state.value)))
      .rejects.toThrow("did not grant calendar.read");
    expect(calendar.entries).not.toHaveBeenCalled();
  });

  it("creates an end-session request only after successful authentication", async () => {
    const transaction = await AuthorizationTransaction.start();
    const authorizationServer = authorizationServerFake();
    const flow = new AuthorizationFlow(
      authorizationServer,
      calendarFake(),
      transactionRepositoryFake(transaction),
      ISSUER,
      OAuthScope.of("calendar.read"),
    );

    expect(() => flow.endSession()).toThrow("No authenticated session");

    await flow.complete(callbackResponse(transaction.state.value));
    const logoutUrl = flow.endSession();

    expect(logoutUrl.pathname).toContain("logout");
    expect(authorizationServer.endSessionUrl).toHaveBeenCalledOnce();
  });

  it("keeps logout available when Calendar API rejects the request", async () => {
    const transaction = await AuthorizationTransaction.start();
    const authorizationServer = authorizationServerFake();
    const calendar: CalendarGateway = {
      entries: vi.fn(async () => {
        throw new Error("Calendar API rejected the request with HTTP 401");
      }),
    };
    const flow = new AuthorizationFlow(
      authorizationServer,
      calendar,
      transactionRepositoryFake(transaction),
      ISSUER,
      OAuthScope.of("calendar.read"),
    );

    await expect(flow.complete(callbackResponse(transaction.state.value)))
      .rejects.toThrow("HTTP 401");

    expect(flow.hasAuthenticatedSession()).toBe(true);
    expect(flow.endSession().pathname).toContain("logout");
  });
});

function callbackResponse(state: string): AuthorizationResponse {
  return {
    outcome: "success",
    code: new AuthorizationCode("short-lived-code"),
    state: OAuthState.restore(state),
    issuer: new AuthorizationResponseIssuer(ISSUER),
  };
}

function authorizationServerFake(
  grantedScopes = GrantedScopes.of("openid", "calendar.read"),
): AuthorizationServerGateway {
  return {
    authorizationUrl: vi.fn(() => new URL(`${ISSUER}/protocol/openid-connect/auth`)),
    exchangeCode: vi.fn(async () => ({
      accessToken: new AccessToken("synthetic-access-token"),
      idToken: new IdToken("synthetic-id-token"),
      subject: new SubjectIdentifier("garden-user-id"),
      lifetime: new TokenLifetime(300),
      grantedScopes,
    })),
    endSessionUrl: vi.fn(() => new URL(`${ISSUER}/protocol/openid-connect/logout`)),
  };
}

function calendarFake(): CalendarGateway {
  return { entries: vi.fn(async () => []) };
}

function transactionRepositoryFake(
  transaction: AuthorizationTransaction,
): AuthorizationTransactionRepository {
  return {
    save: vi.fn(),
    find: vi.fn(() => ({ transaction, exchangeDemonstration: "correct" as const })),
    remove: vi.fn(),
  };
}
