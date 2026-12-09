package garden.identity.flows.calendar.domain;

public record Title(String value) {

    public Title {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Title must not be blank");
        }
        value = value.strip();
    }

}
