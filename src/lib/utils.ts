import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function numberFormat(options: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat("de-DE", options);
}

export function formatEuro(value: number, maximumFractionDigits = 0) {
  return `${numberFormat({
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(value)} €`;
}

export function formatProzent(value: number, fractionDigits = 1) {
  return `${numberFormat({
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)} %`;
}

/** Historische Wertentwicklung pro Jahr – bewusst ohne Abkürzung und ohne Garantie. */
export function formatRendite(value: number) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatProzent(value, 1)} pro Jahr`;
}

/** Fondsvolumen kompakt: 79500 -> "79,5 Mrd. €", 1500 -> "1.500 Mio. €". */
export function formatVolumen(mio: number) {
  if (mio >= 1000) {
    return `${numberFormat({
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(mio / 1000)} Mrd. €`;
  }
  return `${numberFormat({ maximumFractionDigits: 0 }).format(mio)} Mio. €`;
}

export function formatSparrate(value: number) {
  if (value <= 0) return "Keine Sparrate geplant";
  return `${formatEuro(value)} pro Monat`;
}

export function formatDatum(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unbekanntes Datum";
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
