import type { CalendarEntry } from "../../../domain/calendar/CalendarEntry";

export class FlowView {
  private readonly trace = requiredElement<HTMLOListElement>("trace");
  private readonly calendar = requiredElement<HTMLDivElement>("calendar");

  clearTrace(): void {
    this.trace.replaceChildren();
  }

  addTrace(title: string, detail: string): void {
    const item = document.createElement("li");
    const heading = document.createElement("strong");
    heading.textContent = title;
    const description = document.createElement("span");
    description.textContent = detail;
    item.append(heading, description);
    this.trace.append(item);
  }

  showCalendar(entries: CalendarEntry[]): void {
    this.calendar.classList.remove("empty");
    this.calendar.replaceChildren(...entries.map((entry) => {
      const article = document.createElement("article");
      const title = document.createElement("h3");
      title.textContent = entry.title.value;
      const time = document.createElement("p");
      time.textContent = `${formatDate(entry.timeRange.startsAt)}–${formatTime(entry.timeRange.endsAt)}`;
      article.append(title, time);
      return article;
    }));
  }

  showError(message: string): void {
    this.addTrace("Flow stopped", message);
  }
}

export function requiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (element === null) {
    throw new Error(`Required UI element #${id} is missing`);
  }
  return element as T;
}

export function redact(value: string): string {
  if (value.length < 12) {
    return "[redacted]";
  }
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(value);
}

function formatTime(value: Date): string {
  return new Intl.DateTimeFormat("en", {
    timeStyle: "short",
    timeZone: "UTC",
  }).format(value);
}
