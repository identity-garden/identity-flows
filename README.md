# Identity Flows

Small runnable digital identity protocol demonstrations for Identity Garden.

Each protocol-family directory contains independently understandable and
runnable learning examples. A flow owns its client shape, Authorization Server
configuration, protected API, tests, expected output, and security boundaries.
Examples may reuse the Identity Garden story without pretending that a browser
client, a device client, and a CIBA client are the same technical component.

## Flows

| Flow | Status |
| --- | --- |
| [`oauth/authorization-code-pkce`](oauth/authorization-code-pkce/) | Runnable demo |

## Repository principles

- Every flow runs independently from its own directory.
- Protocol actors remain visible as separate trust boundaries.
- Each flow carries its own deliberate simplifications and threat notes.
- Synthetic identities, credentials, tokens, and resource data are used.
- Duplication is acceptable until a genuinely stable shared component emerges.
- `shared/` code is introduced only after more than one implemented flow needs
  the same behavior for the same reason.

See [`docs/conventions.md`](docs/conventions.md) for the intended structure.
