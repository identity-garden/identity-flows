import "./styles.css";

import { CalendarApiClient } from "./adapter/out/calendar/CalendarApiClient";
import {
  AuthorizationCodeExchangeError,
  KeycloakClient,
} from "./adapter/out/keycloak/KeycloakClient";
import { SessionAuthorizationTransactionRepository } from "./adapter/out/session/SessionAuthorizationTransactionRepository";
import { FlowView, redact, requiredElement } from "./adapter/in/browser/FlowView";
import { authorizationResponseFrom } from "./adapter/in/browser/AuthorizationResponseMapper";
import { AuthorizationFlow } from "./application/AuthorizationFlow";
import { flowConfiguration } from "./config";
import type { ExchangeDemonstration } from "./application/model/AuthorizationAttempt";

const view = new FlowView();
const flow = new AuthorizationFlow(
  new KeycloakClient(flowConfiguration),
  new CalendarApiClient(flowConfiguration.calendarApiUrl),
  new SessionAuthorizationTransactionRepository(),
  flowConfiguration.issuer,
  flowConfiguration.requiredCalendarScope,
);

requiredElement<HTMLButtonElement>("connect").addEventListener("click", () => {
  void start("correct");
});
requiredElement<HTMLButtonElement>("connect-broken").addEventListener("click", () => {
  void start("deliberately-incorrect");
});
const logoutButton = requiredElement<HTMLButtonElement>("logout");
logoutButton.addEventListener("click", () => {
  try {
    view.addTrace("End session request", "Redirecting the browser to Keycloak's end-session endpoint");
    window.location.assign(flow.endSession());
  } catch (error) {
    view.showError(errorMessage(error));
  }
});

if (window.location.pathname === "/callback") {
  void complete();
}

async function start(mode: ExchangeDemonstration): Promise<void> {
  view.clearTrace();
  try {
    const started = await flow.start(mode);
    view.addTrace("Browser transaction", `state ${redact(started.transaction.state.value)}`);
    view.addTrace("OIDC nonce", redact(started.transaction.nonce.value));
    view.addTrace("PKCE verifier", `${redact(started.transaction.verifier.value)} — kept in this tab`);
    view.addTrace("PKCE challenge", started.transaction.challenge.value);
    view.addTrace(
      "Authorization request",
      mode === "correct" ? "Opening Keycloak with S256 PKCE" : "Opening Keycloak; token exchange will use a different verifier",
    );
    window.location.assign(started.authorizationUrl);
  } catch (error) {
    view.showError(errorMessage(error));
  }
}

async function complete(): Promise<void> {
  view.clearTrace();
  try {
    const callbackUrl = new URL(window.location.href);
    window.history.replaceState({}, "", "/");
    const completed = await flow.complete(authorizationResponseFrom(callbackUrl));
    view.addTrace("Authorization response", "state and response issuer matched the active transaction");
    view.addTrace(
      "Code exchange",
      `Keycloak accepted the stored verifier (${redact(completed.transaction.verifier.value)})`,
    );
    view.addTrace("ID Token", `signature, issuer, audience, nonce, lifetime, and subject validated`);
    view.addTrace(
      "Token response",
      `Bearer token received; scope ${completed.grantedScopes.values().join(" ")}; expires in ${completed.lifetime.seconds}s`,
    );
    view.addTrace("Calendar API", "access token accepted for calendar-api and calendar.read");
    view.showCalendar(completed.entries);
  } catch (error) {
    if (error instanceof AuthorizationCodeExchangeError && error.oauthError === "invalid_grant") {
      view.addTrace("Expected PKCE failure", "Keycloak rejected the code exchange with invalid_grant");
    } else {
      view.showError(errorMessage(error));
    }
  } finally {
    logoutButton.hidden = !flow.hasAuthenticatedSession();
    flow.finish();
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unexpected flow error";
}
