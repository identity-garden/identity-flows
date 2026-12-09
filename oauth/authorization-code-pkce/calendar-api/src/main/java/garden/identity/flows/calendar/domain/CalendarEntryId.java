package garden.identity.flows.calendar.domain;

public record CalendarEntryId(String value) {

    public CalendarEntryId {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Calendar entry ID must not be blank");
        }
        if (!value.matches("[a-z0-9]+(?:-[a-z0-9]+)*")) {
            throw new IllegalArgumentException(
                    "Calendar entry ID must contain lowercase words separated by hyphens");
        }
    }

}
