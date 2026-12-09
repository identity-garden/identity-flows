import type { AccessToken } from "../../../application/model/AuthenticatedSession";
import {
  CalendarEntry,
  CalendarEntryId,
  CalendarTimeRange,
  Title,
} from "../../../domain/calendar/CalendarEntry";
import type { CalendarResponseDto } from "./dto/CalendarResponseDto";
import type { CalendarGateway } from "../../../application/gateway/CalendarGateway";

export class CalendarApiClient implements CalendarGateway {
  constructor(private readonly endpoint: string) {}

  async entries(accessToken: AccessToken): Promise<CalendarEntry[]> {
    const response = await fetch(this.endpoint, {
      headers: { Authorization: `Bearer ${accessToken.value}` },
    });
    if (!response.ok) {
      throw new Error(`Calendar API rejected the request with HTTP ${response.status}`);
    }

    const dto = calendarResponseDto(await response.json());
    return dto.entries.map((entry) => new CalendarEntry(
      new CalendarEntryId(entry.id),
      new Title(entry.title),
      new CalendarTimeRange(new Date(entry.startsAt), new Date(entry.endsAt)),
    ));
  }
}

function calendarResponseDto(value: unknown): CalendarResponseDto {
  if (!isRecord(value) || !Array.isArray(value.entries)) {
    throw new Error("Calendar API response does not contain an entries array");
  }
  const entries = value.entries.map((entry) => {
    if (!isRecord(entry)
      || typeof entry.id !== "string"
      || typeof entry.title !== "string"
      || typeof entry.startsAt !== "string"
      || typeof entry.endsAt !== "string") {
      throw new Error("Calendar API response contains an invalid entry");
    }
    return { id: entry.id, title: entry.title, startsAt: entry.startsAt, endsAt: entry.endsAt };
  });
  return { entries };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
