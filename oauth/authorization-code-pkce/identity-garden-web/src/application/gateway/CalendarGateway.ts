import type { AccessToken } from "../model/AuthenticatedSession";
import type { CalendarEntry } from "../../domain/calendar/CalendarEntry";

export interface CalendarGateway {
  entries(accessToken: AccessToken): Promise<CalendarEntry[]>;
}
