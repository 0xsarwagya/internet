const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const SHORT_DAY_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

export function formatDay(isoDate: string): string {
  return DAY_FORMAT.format(new Date(isoDate));
}

export function formatShortDay(isoDate: string): string {
  return SHORT_DAY_FORMAT.format(new Date(isoDate));
}
