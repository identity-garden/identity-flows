import { describe, expect, it } from "vitest";

import { GrantedScopes, OAuthScope, RequestedScopes } from "./OAuthScope";

describe("GrantedScopes", () => {
  it("uses the requested scopes when token response omits scope", () => {
    const requested = RequestedScopes.of("openid", "calendar.read");

    const granted = GrantedScopes.fromTokenResponse(undefined, requested);

    expect(granted.contains(OAuthScope.of("calendar.read"))).toBe(true);
  });

  it("uses an explicit reduced scope from token response", () => {
    const requested = RequestedScopes.of("openid", "calendar.read");

    const granted = GrantedScopes.fromTokenResponse("openid", requested);

    expect(granted.contains(OAuthScope.of("calendar.read"))).toBe(false);
  });
});
