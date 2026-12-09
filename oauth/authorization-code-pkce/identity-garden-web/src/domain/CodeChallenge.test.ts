import { describe, expect, it } from "vitest";

import { CodeChallenge } from "./CodeChallenge";
import { CodeVerifier } from "./CodeVerifier";

describe("CodeChallenge", () => {
  it("matches the RFC 7636 S256 example", async () => {
    const verifier = CodeVerifier.restore("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk");

    const challenge = await CodeChallenge.from(verifier);

    expect(challenge.value).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
  });
});
