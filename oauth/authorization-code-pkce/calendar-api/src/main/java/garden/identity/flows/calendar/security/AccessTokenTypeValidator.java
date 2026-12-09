package garden.identity.flows.calendar.security;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

public final class AccessTokenTypeValidator implements OAuth2TokenValidator<Jwt> {

    private static final OAuth2Error INVALID_TYPE = new OAuth2Error(
            "invalid_token",
            "The JWT is not an RFC 9068 access token",
            null);

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {
        Object type = jwt.getHeaders().get("typ");
        if ("at+jwt".equals(type) || "application/at+jwt".equals(type)) {
            return OAuth2TokenValidatorResult.success();
        }
        return OAuth2TokenValidatorResult.failure(INVALID_TYPE);
    }
}
