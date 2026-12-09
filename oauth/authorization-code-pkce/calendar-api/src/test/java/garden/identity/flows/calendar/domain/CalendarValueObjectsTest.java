package garden.identity.flows.calendar.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.OffsetDateTime;

import org.junit.jupiter.api.Test;

class CalendarValueObjectsTest {

    @Test
    void titleRemovesAccidentalOuterWhitespace() {
        assertThat(new Title("  Garden review  ").value()).isEqualTo("Garden review");
    }

    @Test
    void titleRejectsBlankValue() {
        assertThatThrownBy(() -> new Title("  "))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Title must not be blank");
    }

    @Test
    void calendarEntryIdRejectsTransportStyleIdentifier() {
        assertThatThrownBy(() -> new CalendarEntryId("Garden Review"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("lowercase words");
    }

    @Test
    void timeRangeRejectsEndBeforeStart() {
        StartTime start = new StartTime(OffsetDateTime.parse("2026-08-10T10:00:00Z"));
        EndTime end = new EndTime(OffsetDateTime.parse("2026-08-10T09:59:00Z"));

        assertThatThrownBy(() -> new TimeRange(start, end))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("End time must be after start time");
    }
}
