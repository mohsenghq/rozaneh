import { Coordinates, CalculationMethod, PrayerTimes } from "adhan";
import type { Locale } from "./calendar";

export interface PrayerEntry {
  key: string;
  label: string;
  time: Date;
}

const LABELS: Record<string, { fa: string; en: string }> = {
  fajr: { fa: "اذان صبح", en: "Fajr" },
  sunrise: { fa: "طلوع آفتاب", en: "Sunrise" },
  dhuhr: { fa: "اذان ظهر", en: "Dhuhr" },
  asr: { fa: "اذان عصر", en: "Asr" },
  maghrib: { fa: "اذان مغرب", en: "Maghrib" },
  isha: { fa: "اذان عشا", en: "Isha" },
};

const ASR_ISHA = new Set(["asr", "isha"]);

function dayEntries(lat: number, lng: number, locale: Locale, date: Date): PrayerEntry[] {
  const pt = new PrayerTimes(new Coordinates(lat, lng), date, CalculationMethod.Tehran());
  return [
    { key: "fajr", label: LABELS.fajr[locale], time: pt.fajr },
    { key: "sunrise", label: LABELS.sunrise[locale], time: pt.sunrise },
    { key: "dhuhr", label: LABELS.dhuhr[locale], time: pt.dhuhr },
    { key: "asr", label: LABELS.asr[locale], time: pt.asr },
    { key: "maghrib", label: LABELS.maghrib[locale], time: pt.maghrib },
    { key: "isha", label: LABELS.isha[locale], time: pt.isha },
  ];
}

function nextDayFajr(lat: number, lng: number, locale: Locale, date: Date): PrayerEntry {
  const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const entry = dayEntries(lat, lng, locale, tomorrow).find((e) => e.key === "fajr");
  return entry ?? { key: "fajr", label: LABELS.fajr[locale], time: new Date(NaN) };
}

/**
 * Prayer times for the day containing `date`. Asr and Isha are optional
 * because the everyday prayer table lists only Fajr, Sunrise, Dhuhr and
 * Maghrib; `next` always points at a visible prayer, rolling over to the
 * following day's Fajr once the last visible time has passed.
 */
export function prayerTimes(
  lat: number,
  lng: number,
  locale: Locale,
  date = new Date(),
  includeAsrIsha = true,
) {
  const entries = dayEntries(lat, lng, locale, date).filter(
    (entry) => includeAsrIsha || !ASR_ISHA.has(entry.key),
  );
  const next =
    entries.find((entry) => entry.time.getTime() > date.getTime()) ??
    nextDayFajr(lat, lng, locale, date);

  return { entries, next };
}
