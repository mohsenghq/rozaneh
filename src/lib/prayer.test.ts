import { describe, expect, it } from "vitest";
import { prayerTimes } from "./prayer";

const LAT = 35.6892;
const LNG = 51.389;
const DATE = new Date(2026, 10, 20, 12, 0, 0, 0);

function after(time: Date, minutes = 1): Date {
  return new Date(time.getTime() + minutes * 60_000);
}

describe("prayerTimes", () => {
  it("lists all six prayers by default", () => {
    const { entries } = prayerTimes(LAT, LNG, "fa", DATE);
    expect(entries.map((e) => e.key)).toEqual([
      "fajr",
      "sunrise",
      "dhuhr",
      "asr",
      "maghrib",
      "isha",
    ]);
  });

  it("hides Asr and Isha when they are turned off", () => {
    const { entries } = prayerTimes(LAT, LNG, "fa", DATE, false);
    expect(entries.map((e) => e.key)).toEqual(["fajr", "sunrise", "dhuhr", "maghrib"]);
  });

  it("picks the next visible prayer when Asr and Isha are hidden", () => {
    const all = prayerTimes(LAT, LNG, "fa", DATE);
    const dhuhr = all.entries.find((e) => e.key === "dhuhr")!;
    const now = after(dhuhr.time);

    expect(prayerTimes(LAT, LNG, "fa", now, true).next.key).toBe("asr");
    expect(prayerTimes(LAT, LNG, "fa", now, false).next.key).toBe("maghrib");
  });

  it("rolls over to the next day's Fajr after the last visible prayer", () => {
    const visible = prayerTimes(LAT, LNG, "fa", DATE, false);
    const maghrib = visible.entries.find((e) => e.key === "maghrib")!;
    const now = after(maghrib.time);

    const { next } = prayerTimes(LAT, LNG, "fa", now, false);
    expect(next.key).toBe("fajr");
    expect(next.time.getTime()).toBeGreaterThan(now.getTime());
    expect(next.time.toDateString()).toBe(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toDateString(),
    );
  });

  it("rolls over to the next day's Fajr after Isha", () => {
    const all = prayerTimes(LAT, LNG, "fa", DATE);
    const isha = all.entries.find((e) => e.key === "isha")!;
    const now = after(isha.time);

    const { next } = prayerTimes(LAT, LNG, "fa", now, true);
    expect(next.key).toBe("fajr");
    expect(next.time.getTime()).toBeGreaterThan(now.getTime());
  });
});
