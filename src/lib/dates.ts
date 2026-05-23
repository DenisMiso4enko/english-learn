/** YYYY-MM-DD in the browser's local timezone. */
export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** YYYY-MM-DD for a specific IANA timezone (server-side). */
export function formatDateKeyInTimeZone(
  date: Date,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getAppTimeZone(): string {
  return process.env.APP_TIMEZONE ?? "Europe/Moscow";
}

/** UTC range covering one calendar day in the given timezone. */
export function getUtcBoundsForLocalDay(
  dateKey: string,
  timeZone: string,
): { start: Date; end: Date } {
  const startMs = findUtcForLocalMidnight(dateKey, timeZone);
  const nextKey = formatDateKeyInTimeZone(
    new Date(startMs + 24 * 60 * 60 * 1000),
    timeZone,
  );
  const endMs = findUtcForLocalMidnight(nextKey, timeZone);
  return { start: new Date(startMs), end: new Date(endMs) };
}

function findUtcForLocalMidnight(dateKey: string, timeZone: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  let lo = Date.UTC(y, m - 1, d - 2, 0, 0, 0);
  let hi = Date.UTC(y, m - 1, d + 2, 0, 0, 0);

  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (formatDateKeyInTimeZone(new Date(mid), timeZone) >= dateKey) {
      hi = mid;
    } else {
      lo = mid;
    }
  }

  return hi;
}

export function buildActivityMap(
  entries: { createdAt: string | Date }[],
  toKey: (date: Date) => string = formatLocalDateKey,
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const entry of entries) {
    const day = toKey(new Date(entry.createdAt));
    map[day] = (map[day] ?? 0) + 1;
  }
  return map;
}
