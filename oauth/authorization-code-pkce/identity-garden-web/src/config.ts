import { OAuthScope, RequestedScopes } from "./domain/OAuthScope";

export const flowConfiguration = {
  issuer: "http://localhost:8080/realms/identity-garden",
  clientId: "identity-garden-web",
  redirectUri: "http://localhost:8081/callback",
  requestedScopes: RequestedScopes.of("openid", "calendar.read"),
  requiredCalendarScope: OAuthScope.of("calendar.read"),
  calendarApiUrl: "http://localhost:8090/calendar",
} as const;
