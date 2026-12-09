export interface CalendarEntryDto {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
}

export interface CalendarResponseDto {
  entries: CalendarEntryDto[];
}
