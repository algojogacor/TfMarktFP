import { describe, expect, it } from "vitest";
import {
  DEFAULT_OPEN_SCHEDULE,
  evaluateSchedule,
  formatScheduleSummary,
  type ScheduleConfig,
} from "./schedule";

describe("schedule domain — Asia/Jakarta (WIB) open/close evaluator", () => {
  it("always opens in 'buka' mode and always closes in 'tutup' mode", () => {
    const sampleDate = new Date("2026-12-02T10:00:00Z"); // 17:00 WIB Wednesday

    const openRes = evaluateSchedule(DEFAULT_OPEN_SCHEDULE, sampleDate);
    expect(openRes.isOpen).toBe(true);
    expect(openRes.wibDate).toBe("2026-12-02");
    expect(openRes.wibTime).toBe("17:00");
    expect(openRes.wibDay).toBe(3);

    const closedRes = evaluateSchedule(
      { ...DEFAULT_OPEN_SCHEDULE, mode: "tutup" },
      sampleDate
    );
    expect(closedRes.isOpen).toBe(false);
    expect(closedRes.reason).toContain("Admin");
  });

  it("evaluates UTC timestamps strictly in Asia/Jakarta (WIB, UTC+7)", () => {
    // 2026-12-02T17:30:00Z = 2026-12-03 00:30 WIB (Thursday, day 4)
    const afterMidnightWib = new Date("2026-12-02T17:30:00Z");
    const thursdayOnly: ScheduleConfig = {
      mode: "jadwal",
      days: [4],
      startDate: "2026-12-03",
      endDate: "2026-12-03",
      startTime: "00:00",
      endTime: "01:00",
    };

    const result = evaluateSchedule(thursdayOnly, afterMidnightWib);
    expect(result.isOpen).toBe(true);
    expect(result.wibDate).toBe("2026-12-03");
    expect(result.wibTime).toBe("00:30");
    expect(result.wibDay).toBe(4);
  });

  it("blocks before startDate, after endDate, wrong weekday, and outside time window", () => {
    const config: ScheduleConfig = {
      mode: "jadwal",
      days: [1, 3, 5], // Mon, Wed, Fri
      startDate: "2026-12-01",
      endDate: "2026-12-10",
      startTime: "16:00",
      endTime: "22:00",
    };

    // Before startDate: 2026-11-30 18:00 WIB (Mon)
    expect(
      evaluateSchedule(config, new Date("2026-11-30T11:00:00Z")).isOpen
    ).toBe(false);

    // After endDate: 2026-12-11 18:00 WIB (Fri)
    expect(
      evaluateSchedule(config, new Date("2026-12-11T11:00:00Z")).isOpen
    ).toBe(false);

    // Wrong weekday: 2026-12-01 18:00 WIB (Tuesday = 2)
    expect(
      evaluateSchedule(config, new Date("2026-12-01T11:00:00Z")).isOpen
    ).toBe(false);

    // Too early: 2026-12-02 15:59 WIB (Wed)
    expect(
      evaluateSchedule(config, new Date("2026-12-02T08:59:00Z")).isOpen
    ).toBe(false);

    // Boundary start: 2026-12-02 16:00 WIB (Wed)
    expect(
      evaluateSchedule(config, new Date("2026-12-02T09:00:00Z")).isOpen
    ).toBe(true);

    // Boundary end: 2026-12-02 22:00 WIB (Wed)
    expect(
      evaluateSchedule(config, new Date("2026-12-02T15:00:00Z")).isOpen
    ).toBe(true);

    // Too late: 2026-12-02 22:01 WIB (Wed)
    expect(
      evaluateSchedule(config, new Date("2026-12-02T15:01:00Z")).isOpen
    ).toBe(false);
  });

  it("throws RangeError on malformed dates, invalid times, or inverted ranges", () => {
    const now = new Date("2026-12-02T10:00:00Z");

    expect(() =>
      evaluateSchedule(
        {
          mode: "jadwal",
          days: [3],
          startDate: "02-12-2026",
          endDate: null,
          startTime: "08:00",
          endTime: "20:00",
        },
        now
      )
    ).toThrow(RangeError);

    expect(() =>
      evaluateSchedule(
        {
          mode: "jadwal",
          days: [3],
          startDate: "2026-12-10",
          endDate: "2026-12-01",
          startTime: "08:00",
          endTime: "20:00",
        },
        now
      )
    ).toThrow(RangeError);

    expect(() =>
      evaluateSchedule(
        {
          mode: "jadwal",
          days: [3],
          startDate: null,
          endDate: null,
          startTime: "23:00",
          endTime: "10:00",
        },
        now
      )
    ).toThrow(RangeError);
  });

  it("renders human-readable Indonesian schedule summary", () => {
    expect(formatScheduleSummary(DEFAULT_OPEN_SCHEDULE)).toBe("Buka selalu");
    expect(
      formatScheduleSummary({ ...DEFAULT_OPEN_SCHEDULE, mode: "tutup" })
    ).toBe("Tutup selalu (oleh Admin)");
    expect(
      formatScheduleSummary({
        mode: "jadwal",
        days: [1, 5],
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        startTime: "16:00",
        endTime: "23:00",
      })
    ).toBe("Senin, Jumat • 2026-12-01 s/d 2026-12-31 • 16:00–23:00 WIB");
  });
});
