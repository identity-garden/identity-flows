# Protocol contract

This file records the names and values shared by the three components in this
demonstration. It is an implementation contract, not a general recommendation
for production deployments.

## Endpoints and identifiers

| Purpose | Value |
| --- | --- |
| Browser-visible issuer | `http://localhost:8080/realms/identity-garden` |
| Public client ID | `identity-garden-web` |
| Web origin | `http://localhost:8081` |
| Redirect URI | `http://localhost:8081/callback` |
| Post-logout redirect URI | `http://localhost:8081/` |
| Calendar API audience | `calendar-api` |
| Delegated scope | `calendar.read` |

The browser-visible issuer remains the expected `iss` value even when a
container retrieves signing keys through the internal Docker network.

## Public client

Identity Garden Web is a browser SPA. It has no client secret and does not use
client authentication at the token endpoint. Keycloak accepts Authorization
Code Flow for this client, requires PKCE with `S256`, and disables implicit,
password, and service-account grants.

The client requests `openid calendar.read`. The `openid` value makes
the request an OpenID Connect Authentication Request. The `calendar.read`
client scope adds `calendar-api` to the access token audience.

Keycloak is configured to issue access tokens with the RFC 9068 JOSE header
type `at+jwt`. Calendar API requires that header type in addition to the
signature, issuer, lifetime, audience, and scope checks. The generic `JWT`
header type used by an ID Token is therefore not accepted as an access token.

## Resource server checks

Calendar API will accept a request only after validating at least:

- the JWT signature against Keycloak's current signing keys;
- the exact issuer;
- the token lifetime;
- the `calendar-api` audience;
- the `calendar.read` scope.

Passing those checks establishes token validity and the delegated category of
access. The API still owns the final decision about the requested resource.

## Synthetic development identity

The imported realm contains one local demonstration account:

```text
username: garden-user
password: garden-demo-only
```

These values are intentionally non-secret and must never be reused outside the
local disposable environment.
