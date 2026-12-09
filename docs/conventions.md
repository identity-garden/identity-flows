# Flow conventions

## Directory shape

Each demonstration belongs in `<protocol-family>/<flow-name>/`, for example
`oauth/authorization-code-pkce/`, and should normally contain:

```text
README.md
compose.yaml
<client>/
<resource-server>/
<authorization-server-configuration>/
tests/
```

The family directory names the primary specification family, such as `oauth`
or `openid-connect`. The exact client type belongs to the protocol scenario. Do not create a common
Identity Garden application merely because several examples use the same name
and story.

## Independence

A reader should be able to enter one flow directory and follow its setup
without first building another demonstration. Configuration may be duplicated
when that makes trust boundaries and protocol differences easier to inspect.

## Shared code

Do not extract code into `shared/` after its first use. Consider extraction only
after at least two flows require the same behavior and sharing does not hide an
important protocol difference.

## Domain language

Java components use explicit domain types for meaningful concepts. Prefer
value objects such as `CalendarEntryId`, `Title`, and `StartTime` over passing
unconstrained strings and timestamps through the application. Value objects
own their invariants and should keep transport serialization simple when that
does not weaken the domain model.

Do not wrap primitives mechanically. Introduce a type when it names a domain
concept, protects an invariant, prevents accidental interchange, or makes an
operation's intent clearer.

## Boundary DTOs

Objects entering or leaving a component boundary use the `Dto` suffix and stay
inside the adapter that owns that boundary. A web response DTO belongs to the
web adapter; a DTO received from an external API belongs to that API's outbound
adapter. DTOs do not become domain objects and do not cross into the domain or
application model.

Map explicitly between boundary DTOs and domain types. Serialization concerns
and framework annotations belong to adapters, not to domain value objects.

## Extensions and variants

An extension that materially changes token handling or security properties
should usually be a separate runnable flow. For example,
`authorization-code-pkce-dpop` can be compared with
`authorization-code-pkce` without making the foundational example conditional
or harder to follow.
