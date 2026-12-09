package garden.identity.flows.calendar.domain;

import java.time.OffsetDateTime;
import java.util.Objects;

public record StartTime(OffsetDateTime value) {

    public StartTime {
        Objects.requireNonNull(value, "Start time must not be null");
    }
}
