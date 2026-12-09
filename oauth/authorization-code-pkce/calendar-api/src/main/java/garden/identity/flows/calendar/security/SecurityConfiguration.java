package garden.identity.flows.calendar.security;

import java.util.List;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableMethodSecurity
@EnableConfigurationProperties(CalendarSecurityProperties.class)
public class SecurityConfiguration {

    @Bean
    SecurityFilterChain calendarSecurity(
            HttpSecurity http,
            SecurityAuthenticationEntryPoint authenticationEntryPoint,
            SecurityAccessDeniedHandler accessDeniedHandler) throws Exception {
        return http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/actuator/health").permitAll()
                        .anyRequest().authenticated())
                .oauth2ResourceServer(resourceServer -> resourceServer
                        .jwt(Customizer.withDefaults())
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler))
                .build();
    }

    @Bean
    SecurityAuthenticationEntryPoint securityAuthenticationEntryPoint() {
        return new SecurityAuthenticationEntryPoint();
    }

    @Bean
    SecurityAccessDeniedHandler securityAccessDeniedHandler() {
        return new SecurityAccessDeniedHandler();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(CalendarSecurityProperties properties) {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(properties.webOrigin()));
        configuration.setAllowedMethods(List.of("GET"));
        configuration.setAllowedHeaders(List.of("Authorization"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/calendar", configuration);
        return source;
    }

    @Bean
    JwtDecoder jwtDecoder(CalendarSecurityProperties properties) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(properties.jwkSetUri())
                .jwsAlgorithm(SignatureAlgorithm.RS256)
                .validateType(false)
                .build();

        OAuth2TokenValidator<Jwt> lifetime = new SecurityLoggingTokenValidator(
                "lifetime",
                new JwtTimestampValidator());
        OAuth2TokenValidator<Jwt> issuer = new SecurityLoggingTokenValidator(
                "issuer",
                new JwtIssuerValidator(properties.issuer()));
        OAuth2TokenValidator<Jwt> audience = new SecurityLoggingTokenValidator(
                "audience",
                new AudienceValidator(properties.audience()));
        OAuth2TokenValidator<Jwt> accessTokenType = new SecurityLoggingTokenValidator(
                "token_type",
                new AccessTokenTypeValidator());
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                lifetime,
                issuer,
                audience,
                accessTokenType));

        return decoder;
    }
}
