package garden.identity.flows.calendar.domain;

import java.util.Objects;

public record CalendarEntry(
        CalendarEntryId id,
        Title title,
        TimeRange timeRange) {

    public CalendarEntry {
        Objects.requireNonNull(id, "Calendar entry ID must not be null");
        Objects.requireNonNull(title, "Calendar entry title must not be null");
        Objects.requireNonNull(timeRange, "Calendar entry time range must not be null");
    }
}
