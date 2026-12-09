package garden.identity.flows.calendar.adapter.in.web.dto;

import java.util.List;

public record CalendarResponseDto(List<CalendarEntryDto> entries) {

    public CalendarResponseDto {
        entries = List.copyOf(entries);
    }
}
