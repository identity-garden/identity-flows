package garden.identity.flows.calendar.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("flow.security")
public record CalendarSecurityProperties(
        String issuer,
        String jwkSetUri,
        String audience,
        String webOrigin) {
}
