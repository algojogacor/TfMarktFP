const wibFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDateTimeWib(input: number | Date): string {
  const date = typeof input === "number" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return `${wibFormatter.format(date)} WIB`;
}
