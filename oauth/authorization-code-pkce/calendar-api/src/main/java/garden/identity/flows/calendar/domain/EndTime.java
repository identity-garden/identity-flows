package garden.identity.flows.calendar.domain;

import java.time.OffsetDateTime;
import java.util.Objects;

public record EndTime(OffsetDateTime value) {

    public EndTime {
        Objects.requireNonNull(value, "End time must not be null");
    }
}
