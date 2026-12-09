# Authorization Code with OpenID Connect and PKCE

This flow continues the Identity Garden and Calendar API example from the
reviewed Garden fundamentals.

The Identity Garden web application signs a synthetic user in through Keycloak and asks
for delegated access to synthetic calendar data. The demonstration will make
the authorization request, callback, code exchange, PKCE values, token
validation, and protected API request observable without exposing reusable
credentials.

## Components

```text
Browser
  -> Identity Garden web SPA (public client)
  -> Keycloak Authorization Server
  -> Identity Garden callback
  -> Keycloak token endpoint
  -> Calendar API (Java)
```

Docker Compose builds and starts the three separate runtime components.
Keycloak imports a development realm containing only synthetic configuration
and identity data.

The Calendar API targets Java 25. Keycloak is pinned to version 26.7.1. The web
application is a public OAuth client and does not receive a client secret.

Identity Garden Web is built with TypeScript and Vite, then served as static
files by Nginx. Node is present only in the container build stage. The browser
creates and stores the active authorization transaction in `sessionStorage`;
tokens remain in memory and are not written to browser storage.

The exact issuer, client, redirect, audience, and scope values are recorded in
[`docs/protocol-contract.md`](docs/protocol-contract.md).

## Run the demonstration

### Requirements

You need Docker with Docker Compose. Java, Node.js, Maven, pnpm, Keycloak, and
a database do not need to be installed locally; the container build provides
everything used by the example.

The following local ports must be available:

| Component | URL |
| --- | --- |
| Keycloak | `http://localhost:8080` |
| Identity Garden Web | `http://localhost:8081` |
| Calendar API | `http://localhost:8090` |

### Start

From this directory, run:

```shell
docker compose up --build
```

The first start downloads the container images and application dependencies,
so it can take a few minutes. Wait until Keycloak has started and Calendar API
reports that the application is running, then open:

```text
http://localhost:8081
```

Select **Connect my calendar**, then sign in with the synthetic account:

```text
username: garden-user
password: garden-demo-only
```

The imported account already contains the fields Keycloak requires and has no
required actions, so the flow proceeds directly to the authorization response.
The email address uses the reserved `.invalid` domain and is never contacted.

After the redirect, the page shows the relevant protocol steps and two
synthetic calendar entries. The trace demonstrates that the browser matched
`state` and the authorization response issuer, exchanged the code with its
stored PKCE verifier, validated the ID Token, and called Calendar API with the
access token.

Select **Try an incorrect verifier** to run the deliberate failure path.
Authentication still completes, but the web application sends a different
verifier to the token endpoint. Keycloak rejects the code exchange with
`invalid_grant`, and Calendar API is not called.

After a successful run, select **End session and start again** to send an OIDC
end-session request to Keycloak. The application supplies the ID Token as a
logout hint, Keycloak clears its SSO session, and the browser returns to the
start page. The next run therefore shows the sign-in step again.

### Stop

Stop the foreground process with `Ctrl+C`, then remove the containers and
network:

```shell
docker compose down --remove-orphans
```

The Keycloak realm and synthetic account are imported again on the next start;
the example deliberately does not persist server state.

### Troubleshooting

- If a port is already allocated, stop the local service using port 8080, 8081,
  or 8090 before starting the flow.
- If the web page appears before Keycloak is ready, wait for the Keycloak start
  message in the Compose output and retry.
- Run `docker compose logs authorization-server`, `docker compose logs
  identity-garden-web`, or `docker compose logs calendar-api` from this
  directory to inspect one component.
- Run `docker compose build --no-cache` if a stale local image masks recent
  source changes.

## Deliberate boundaries

- Keycloak development mode, not production hardening;
- ephemeral development storage, not an external database;
- no refresh-token lifecycle;
- no advanced grants or sender-constrained tokens;
- no real credentials, tokens, identities, or calendar data;
- no cloud deployment in the first slice.

## Continue with the explanation

The reviewed Identity Garden learning path explains the protocol before and
after running this example:

- [Authorization Code with PKCE: Follow the Flow](https://identity-garden.github.io/fundamentals/authorization-code-with-pkce/)
  includes the complete sequence diagram;
- [PKCE: Why the Authorization Code Needs Proof](https://identity-garden.github.io/fundamentals/pkce-why-the-code-needs-proof/)
  examines the deliberate incorrect-verifier path;
- [Authorization Code Flow: Threats, Checks, and Common Mistakes](https://identity-garden.github.io/fundamentals/authorization-code-flow-threat-model/)
  explains the controls and their limitations.
