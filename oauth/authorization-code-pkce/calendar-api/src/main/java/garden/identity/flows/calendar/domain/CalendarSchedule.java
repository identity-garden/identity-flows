package garden.identity.flows.calendar.domain;

import java.util.List;

public record CalendarSchedule(List<CalendarEntry> entries) {

    public CalendarSchedule {
        entries = List.copyOf(entries);
    }
}
