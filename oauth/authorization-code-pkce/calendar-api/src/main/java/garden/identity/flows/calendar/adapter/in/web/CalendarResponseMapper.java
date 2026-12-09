package garden.identity.flows.calendar.adapter.in.web;

import garden.identity.flows.calendar.adapter.in.web.dto.CalendarEntryDto;
import garden.identity.flows.calendar.adapter.in.web.dto.CalendarResponseDto;
import garden.identity.flows.calendar.domain.CalendarEntry;
import garden.identity.flows.calendar.domain.CalendarSchedule;
import org.springframework.stereotype.Component;

@Component
public class CalendarResponseMapper {

    public CalendarResponseDto toDto(CalendarSchedule schedule) {
        return new CalendarResponseDto(schedule.entries().stream()
                .map(this::toDto)
                .toList());
    }

    private CalendarEntryDto toDto(CalendarEntry entry) {
        return new CalendarEntryDto(
                entry.id().value(),
                entry.title().value(),
                entry.timeRange().start().value(),
                entry.timeRange().end().value());
    }
}
