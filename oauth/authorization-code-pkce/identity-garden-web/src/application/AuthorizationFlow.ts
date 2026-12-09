import type { CalendarEntry } from "../domain/calendar/CalendarEntry";
import { AuthorizationTransaction } from "../domain/AuthorizationTransaction";
import type { GrantedScopes, OAuthScope } from "../domain/OAuthScope";
import { CodeVerifier } from "../domain/CodeVerifier";
import type { AuthorizationServerGateway } from "./gateway/AuthorizationServerGateway";
import type { CalendarGateway } from "./gateway/CalendarGateway";
import type { AuthorizationTransactionRepository } from "./repository/AuthorizationTransactionRepository";
import type { ExchangeDemonstration } from "./model/AuthorizationAttempt";
import type { AuthorizationResponse } from "./model/AuthorizationResponse";
import type { AuthenticatedSession, SubjectIdentifier, TokenLifetime } from "./model/AuthenticatedSession";

export interface StartedFlow {
  authorizationUrl: URL;
  transaction: AuthorizationTransaction;
}

export interface CompletedFlow {
  entries: CalendarEntry[];
  subject: SubjectIdentifier;
  lifetime: TokenLifetime;
  grantedScopes: GrantedScopes;
  transaction: AuthorizationTransaction;
}

export class AuthorizationFlow {
  private authenticatedSession: AuthenticatedSession | null = null;

  constructor(
    private readonly authorizationServer: AuthorizationServerGateway,
    private readonly calendarApi: CalendarGateway,
    private readonly transactions: AuthorizationTransactionRepository,
    private readonly expectedIssuer: string,
    private readonly requiredCalendarScope: OAuthScope,
  ) {}

  async start(exchangeDemonstration: ExchangeDemonstration): Promise<StartedFlow> {
    const transaction = await AuthorizationTransaction.start();
    this.transactions.save({ transaction, exchangeDemonstration });
    return {
      authorizationUrl: this.authorizationServer.authorizationUrl(transaction),
      transaction,
    };
  }

  async complete(response: AuthorizationResponse): Promise<CompletedFlow> {
    const attempt = this.transactions.find();
    if (attempt === null) {
      throw new Error("No active authorization transaction was found in this browser tab");
    }

    const { transaction } = attempt;
    if (!transaction.state.matches(response.state.value)) {
      throw new Error("Authorization response state does not match this browser transaction");
    }
    if (response.issuer.value !== this.expectedIssuer) {
      throw new Error("Authorization response issuer does not match the configured server");
    }
    if (response.outcome === "error") {
      throw new Error(response.description ?? response.error);
    }

    const verifier = attempt.exchangeDemonstration === "correct"
      ? transaction.verifier
      : CodeVerifier.generate();
    const tokens = await this.authorizationServer.exchangeCode(
      response.code,
      verifier,
      transaction,
    );
    this.authenticatedSession = tokens;
    if (!tokens.grantedScopes.contains(this.requiredCalendarScope)) {
      throw new Error(`Authorization Server did not grant ${this.requiredCalendarScope.value}`);
    }
    const entries = await this.calendarApi.entries(tokens.accessToken);
    return {
      entries,
      subject: tokens.subject,
      lifetime: tokens.lifetime,
      grantedScopes: tokens.grantedScopes,
      transaction,
    };
  }

  finish(): void {
    this.transactions.remove();
  }

  hasAuthenticatedSession(): boolean {
    return this.authenticatedSession !== null;
  }

  endSession(): URL {
    if (this.authenticatedSession === null) {
      throw new Error("No authenticated session is active");
    }
    const endSessionUrl = this.authorizationServer.endSessionUrl(this.authenticatedSession.idToken);
    this.authenticatedSession = null;
    return endSessionUrl;
  }
}
