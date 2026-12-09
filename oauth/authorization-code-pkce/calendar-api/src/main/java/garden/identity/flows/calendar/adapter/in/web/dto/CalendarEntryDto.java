package garden.identity.flows.calendar.adapter.in.web.dto;

import java.time.OffsetDateTime;

public record CalendarEntryDto(
        String id,
        String title,
        OffsetDateTime startsAt,
        OffsetDateTime endsAt) {
}
