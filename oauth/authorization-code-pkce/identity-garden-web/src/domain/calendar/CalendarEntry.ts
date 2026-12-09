export class CalendarEntryId {
  constructor(readonly value: string) {
    if (value.length === 0) {
      throw new Error("Calendar entry ID is missing");
    }
  }
}

export class Title {
  constructor(readonly value: string) {
    if (value.trim().length === 0) {
      throw new Error("Calendar entry title is missing");
    }
  }
}

export class CalendarTimeRange {
  constructor(
    readonly startsAt: Date,
    readonly endsAt: Date,
  ) {
    if (Number.isNaN(startsAt.valueOf()) || Number.isNaN(endsAt.valueOf())) {
      throw new Error("Calendar entry contains an invalid timestamp");
    }
    if (endsAt <= startsAt) {
      throw new Error("Calendar entry end must be after its start");
    }
  }
}

export class CalendarEntry {
  constructor(
    readonly id: CalendarEntryId,
    readonly title: Title,
    readonly timeRange: CalendarTimeRange,
  ) {}
}
