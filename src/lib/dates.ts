/** Today where the user is, as yyyy-mm-dd: the format of the API and of <input type="date">. */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "5 Mar 2026" from "2026-03-05". A calendar date has no time zone, so none may shift it. */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** A calendar month; month is 1 to 12, as in the API. */
export type Month = { year: number; month: number };

export function currentMonth(now = new Date()): Month {
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function addMonths({ year, month }: Month, count: number): Month {
  const index = year * 12 + (month - 1) + count;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** "2026-03", for URLs. */
export function monthKey({ year, month }: Month): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
}

/** The month in "2026-03", or null when it is not one the API accepts. */
export function parseMonth(key: string | null): Month | null {
  const match = /^(\d{4})-(\d{2})$/.exec(key ?? '');
  if (!match) return null;
  const [year, month] = [Number(match[1]), Number(match[2])];
  return year >= 1900 && year <= 9998 && month >= 1 && month <= 12 ? { year, month } : null;
}

/** "March 2026". */
export function formatMonth({ year, month }: Month): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    Date.UTC(year, month - 1),
  );
}

/** First and last day, both included, as the API's report periods want them. */
export type DateRange = { from: string; to: string };

export function monthRange(first: Month, last: Month = first): DateRange {
  const lastDay = new Date(Date.UTC(last.year, last.month, 0)).getUTCDate(); // day 0 is the day before the 1st
  return { from: `${monthKey(first)}-01`, to: `${monthKey(last)}-${lastDay}` };
}
