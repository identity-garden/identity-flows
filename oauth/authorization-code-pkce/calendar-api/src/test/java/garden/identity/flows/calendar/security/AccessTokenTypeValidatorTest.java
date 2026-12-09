package garden.identity.flows.calendar.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

class AccessTokenTypeValidatorTest {

    private final AccessTokenTypeValidator validator = new AccessTokenTypeValidator();

    @Test
    void acceptsRfc9068AccessTokenType() {
        assertThat(validator.validate(jwt("at+jwt")).hasErrors()).isFalse();
    }

    @Test
    void rejectsGenericJwtTypeToPreventTokenConfusion() {
        assertThat(validator.validate(jwt("JWT")).hasErrors()).isTrue();
    }

    private Jwt jwt(String type) {
        Instant issuedAt = Instant.parse("2026-08-09T10:00:00Z");
        return new Jwt(
                "synthetic-token",
                issuedAt,
                issuedAt.plusSeconds(300),
                Map.of("alg", "RS256", "typ", type),
                Map.of("sub", "garden-user"));
    }
}
