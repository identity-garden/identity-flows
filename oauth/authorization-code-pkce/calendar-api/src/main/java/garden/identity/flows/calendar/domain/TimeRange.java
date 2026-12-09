package garden.identity.flows.calendar.domain;

import java.util.Objects;

public record TimeRange(StartTime start, EndTime end) {

    public TimeRange {
        Objects.requireNonNull(start, "Start time must not be null");
        Objects.requireNonNull(end, "End time must not be null");
        if (!end.value().isAfter(start.value())) {
            throw new IllegalArgumentException("End time must be after start time");
        }
    }
}
