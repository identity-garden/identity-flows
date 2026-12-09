package garden.identity.flows.calendar.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

class AudienceValidatorTest {

    private final AudienceValidator validator = new AudienceValidator("calendar-api");

    @Test
    void acceptsCalendarApiAudience() {
        OAuth2TokenValidatorResult result = validator.validate(jwt(List.of("account", "calendar-api")));

        assertThat(result.hasErrors()).isFalse();
    }

    @Test
    void rejectsTokenForAnotherApi() {
        OAuth2TokenValidatorResult result = validator.validate(jwt(List.of("contacts-api")));

        assertThat(result.hasErrors()).isTrue();
        assertThat(result.getErrors()).extracting(error -> error.getErrorCode())
                .containsExactly("invalid_token");
    }

    private Jwt jwt(List<String> audience) {
        Instant issuedAt = Instant.parse("2026-08-09T12:00:00Z");
        return Jwt.withTokenValue("synthetic.jwt.value")
                .header("alg", "RS256")
                .issuer("http://localhost:8080/realms/identity-garden")
                .issuedAt(issuedAt)
                .expiresAt(issuedAt.plusSeconds(300))
                .audience(audience)
                .subject("garden-user")
                .claim("scope", "calendar.read")
                .build();
    }
}
