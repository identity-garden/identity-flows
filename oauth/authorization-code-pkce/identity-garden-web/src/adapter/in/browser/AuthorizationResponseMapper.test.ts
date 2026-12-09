import { describe, expect, it } from "vitest";

import { authorizationResponseFrom } from "./AuthorizationResponseMapper";

describe("authorizationResponseFrom", () => {
  it("maps a successful browser callback to typed application values", () => {
    const url = callbackUrl({ code: "short-lived-code", state: "s".repeat(32), iss: "issuer" });

    const response = authorizationResponseFrom(url);

    expect(response.outcome).toBe("success");
  });

  it("rejects an ambiguous response containing both code and error", () => {
    const url = callbackUrl({
      code: "short-lived-code",
      state: "s".repeat(32),
      iss: "issuer",
      error: "access_denied",
    });

    expect(() => authorizationResponseFrom(url)).toThrow("both success and error");
  });

  it("rejects duplicate protocol parameters", () => {
    const url = callbackUrl({ code: "first", state: "s".repeat(32), iss: "issuer" });
    url.searchParams.append("code", "second");

    expect(() => authorizationResponseFrom(url)).toThrow("duplicate code");
  });

  it("maps an error only when it is bound to the transaction and issuer", () => {
    const url = callbackUrl({
      error: "access_denied",
      state: "s".repeat(32),
      iss: "issuer",
    });

    expect(authorizationResponseFrom(url)).toMatchObject({ outcome: "error", error: "access_denied" });
  });
});

function callbackUrl(parameters: Record<string, string>): URL {
  const url = new URL("http://localhost:8081/callback");
  url.search = new URLSearchParams(parameters).toString();
  return url;
}
