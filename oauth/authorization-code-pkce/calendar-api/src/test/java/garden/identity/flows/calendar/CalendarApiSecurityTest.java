package garden.identity.flows.calendar;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class CalendarApiSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void rejectsRequestWithoutAccessToken() throws Exception {
        mockMvc.perform(get("/calendar"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsTokenWithoutCalendarScope() throws Exception {
        mockMvc.perform(get("/calendar")
                        .with(jwt().jwt(token -> token.claim("scope", "profile"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void returnsSyntheticCalendarForRequiredScope() throws Exception {
        mockMvc.perform(get("/calendar")
                        .with(jwt().jwt(token -> token.claim("scope", "calendar.read"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries.length()").value(2))
                .andExpect(jsonPath("$.entries[0].id").value("garden-review"))
                .andExpect(jsonPath("$.entries[0].startsAt").value("2026-08-10T10:00:00Z"))
                .andExpect(jsonPath("$.entries[0].endsAt").value("2026-08-10T10:45:00Z"));
    }
}
