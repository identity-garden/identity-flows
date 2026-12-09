package garden.identity.flows.calendar.adapter.in.web;

import garden.identity.flows.calendar.adapter.in.web.dto.CalendarResponseDto;
import garden.identity.flows.calendar.application.CalendarQueryService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CalendarController {

    private final CalendarQueryService calendarQueryService;
    private final CalendarResponseMapper responseMapper;

    public CalendarController(
            CalendarQueryService calendarQueryService,
            CalendarResponseMapper responseMapper) {
        this.calendarQueryService = calendarQueryService;
        this.responseMapper = responseMapper;
    }

    @PreAuthorize("hasAuthority('SCOPE_calendar.read')")
    @GetMapping("/calendar")
    CalendarResponseDto calendar() {
        return responseMapper.toDto(calendarQueryService.currentSchedule());
    }
}
