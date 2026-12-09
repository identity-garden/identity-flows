# Identity Flows contributor instructions

These instructions apply to the entire repository.

## Purpose

Keep small digital identity protocol demonstrations runnable, observable, and
independently understandable. Each example should show the protocol actors and
trust boundaries without presenting development configuration as production
guidance.

## Content and security

- Use synthetic identities, credentials, tokens, and resource data.
- Never commit real credentials, keys, tokens, personal data, or reusable
  security material.
- Explain the checks performed by each protocol participant and the limits of
  the demonstration.
- Support protocol and security claims with primary specifications.
- Describe incomplete areas as scope boundaries instead of delivery promises.
- Link only to public resources that readers can access.

## Repository structure

- Keep each flow independently runnable from its own directory.
- Preserve clients, authorization servers, and resource servers as distinct
  components when they represent different trust boundaries.
- Avoid shared code until at least two examples need the same behavior for the
  same reason.
- Keep implementation-specific setup and troubleshooting in the flow README.

## Validation

Before committing a change, run the tests for every affected component. For a
complete flow change, also start it from its documented Docker Compose command
and verify the expected success and failure paths.
