package garden.identity.flows.calendar.application;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;

import garden.identity.flows.calendar.domain.CalendarEntry;
import garden.identity.flows.calendar.domain.CalendarEntryId;
import garden.identity.flows.calendar.domain.CalendarSchedule;
import garden.identity.flows.calendar.domain.EndTime;
import garden.identity.flows.calendar.domain.StartTime;
import garden.identity.flows.calendar.domain.TimeRange;
import garden.identity.flows.calendar.domain.Title;
import org.springframework.stereotype.Service;

@Service
public class CalendarQueryService {

    public CalendarSchedule currentSchedule() {
        return new CalendarSchedule(List.of(
                new CalendarEntry(
                        new CalendarEntryId("garden-review"),
                        new Title("Review the Authorization Code with PKCE flow"),
                        new TimeRange(
                                new StartTime(OffsetDateTime.of(
                                        2026, 8, 10, 10, 0, 0, 0, ZoneOffset.UTC)),
                                new EndTime(OffsetDateTime.of(
                                        2026, 8, 10, 10, 45, 0, 0, ZoneOffset.UTC)))),
                new CalendarEntry(
                        new CalendarEntryId("threat-model"),
                        new Title("Check what PKCE protects and what it does not"),
                        new TimeRange(
                                new StartTime(OffsetDateTime.of(
                                        2026, 8, 11, 13, 30, 0, 0, ZoneOffset.UTC)),
                                new EndTime(OffsetDateTime.of(
                                        2026, 8, 11, 14, 30, 0, 0, ZoneOffset.UTC))))));
    }
}
