package garden.identity.flows.calendar.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

public final class SecurityLoggingTokenValidator implements OAuth2TokenValidator<Jwt> {

    private static final Logger LOGGER = LoggerFactory.getLogger(SecurityLoggingTokenValidator.class);

    private final String check;
    private final OAuth2TokenValidator<Jwt> delegate;

    public SecurityLoggingTokenValidator(
            String check,
            OAuth2TokenValidator<Jwt> delegate) {
        this.check = check;
        this.delegate = delegate;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {
        OAuth2TokenValidatorResult result = delegate.validate(jwt);
        if (result.hasErrors()) {
            LOGGER.warn("security_event=jwt_validation_failed check={}", check);
        }
        return result;
    }
}
