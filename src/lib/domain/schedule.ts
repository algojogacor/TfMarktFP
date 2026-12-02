export type ScheduleMode = "buka" | "tutup" | "jadwal";

export interface ScheduleConfig {
  readonly mode: ScheduleMode;
  readonly days: readonly number[];
  readonly startDate: string | null;
  readonly endDate: string | null;
  readonly startTime: string;
  readonly endTime: string;
}

export interface ScheduleEvaluation {
  readonly isOpen: boolean;
  readonly reason: string;
  readonly summary: string;
  readonly wibDate: string;
  readonly wibTime: string;
  readonly wibDay: number;
}

export const DAY_NAMES_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;

export const DEFAULT_OPEN_SCHEDULE: ScheduleConfig = {
  mode: "buka",
  days: [0, 1, 2, 3, 4, 5, 6],
  startDate: null,
  endDate: null,
  startTime: "00:00",
  endTime: "23:59",
};

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const WIB_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function assertIsoDate(value: string, fieldName: string): string {
  const match = ISO_DATE_RE.exec(value);
  if (!match) {
    throw new RangeError(
      `${fieldName} harus berformat YYYY-MM-DD (diterima: "${value}")`
    );
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(
      `${fieldName} bukan tanggal kalender yang valid: "${value}"`
    );
  }
  return value;
}

function parseMinutes(hhmm: string, fieldName: string): number {
  const match = TIME_RE.exec(hhmm);
  if (!match) {
    throw new RangeError(
      `${fieldName} harus berformat HH:MM 24 jam (diterima: "${hhmm}")`
    );
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

function validateScheduleConfig(config: ScheduleConfig): {
  startMinutes: number;
  endMinutes: number;
} {
  for (const day of config.days) {
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      throw new RangeError(`Indeks hari harus 0..6 (diterima: ${String(day)})`);
    }
  }
  if (config.startDate !== null) {
    assertIsoDate(config.startDate, "startDate");
  }
  if (config.endDate !== null) {
    assertIsoDate(config.endDate, "endDate");
  }
  if (
    config.startDate !== null &&
    config.endDate !== null &&
    config.startDate > config.endDate
  ) {
    throw new RangeError("startDate tidak boleh lebih besar dari endDate.");
  }

  const startMinutes = parseMinutes(config.startTime, "startTime");
  const endMinutes = parseMinutes(config.endTime, "endTime");
  if (startMinutes > endMinutes) {
    throw new RangeError("startTime tidak boleh lebih besar dari endTime.");
  }
  return { startMinutes, endMinutes };
}

function getWibClock(now: Date): {
  wibDate: string;
  wibTime: string;
  wibDay: number;
  minutes: number;
} {
  if (!Number.isFinite(now.getTime())) {
    throw new RangeError("Timestamp Date tidak valid.");
  }
  const parts = WIB_FORMATTER.formatToParts(now);
  const lookup = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  const year = lookup("year");
  const month = lookup("month");
  const day = lookup("day");
  const rawHour = lookup("hour");
  const hour = rawHour === "24" ? "00" : rawHour;
  const minute = lookup("minute");
  const weekday = WEEKDAY_MAP[lookup("weekday")];
  if (weekday === undefined) {
    throw new RangeError("Gagal membaca hari WIB dari Date.");
  }

  return {
    wibDate: `${year}-${month}-${day}`,
    wibTime: `${hour}:${minute}`,
    wibDay: weekday,
    minutes: Number(hour) * 60 + Number(minute),
  };
}

export function formatScheduleSummary(config: ScheduleConfig): string {
  if (config.mode === "buka") {
    return "Buka selalu";
  }
  if (config.mode === "tutup") {
    return "Tutup selalu (oleh Admin)";
  }
  const dayNames =
    config.days
      .map((d) => DAY_NAMES_ID[d])
      .filter((name): name is (typeof DAY_NAMES_ID)[number] => Boolean(name))
      .join(", ") || "Tidak ada hari aktif";

  const datePart =
    config.startDate || config.endDate
      ? `${config.startDate ?? "..."} s/d ${config.endDate ?? "..."}`
      : "semua tanggal";

  return `${dayNames} • ${datePart} • ${config.startTime}–${config.endTime} WIB`;
}

export function evaluateSchedule(
  config: ScheduleConfig,
  now: Date
): ScheduleEvaluation {
  const { startMinutes, endMinutes } = validateScheduleConfig(config);
  const clock = getWibClock(now);
  const summary = formatScheduleSummary(config);

  const build = (isOpen: boolean, reason: string): ScheduleEvaluation => ({
    isOpen,
    reason,
    summary,
    wibDate: clock.wibDate,
    wibTime: clock.wibTime,
    wibDay: clock.wibDay,
  });

  if (config.mode === "buka") return build(true, "Buka selalu.");
  if (config.mode === "tutup") return build(false, "Ditutup oleh Admin.");

  if (config.startDate !== null && clock.wibDate < config.startDate) {
    return build(false, `Belum masuk tanggal buka (${config.startDate}).`);
  }
  if (config.endDate !== null && clock.wibDate > config.endDate) {
    return build(false, `Sudah lewat tanggal tutup (${config.endDate}).`);
  }
  if (!config.days.includes(clock.wibDay)) {
    const todayName = DAY_NAMES_ID[clock.wibDay] ?? "Hari ini";
    return build(false, `Hari ${todayName} di luar jadwal buka.`);
  }
  if (clock.minutes < startMinutes || clock.minutes > endMinutes) {
    return build(
      false,
      `Di luar jam buka (${config.startTime}–${config.endTime} WIB).`
    );
  }
  return build(true, "Sedang buka sesuai jadwal WIB.");
}
