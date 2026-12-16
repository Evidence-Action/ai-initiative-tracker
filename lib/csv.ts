import type { Initiative } from "./types";

const COLS = ["id", "title", "stage", "region", "country", "family", "team", "owner", "impact", "effort", "description"] as const;

// A leading = + - @ would run as a formula in Excel, and descriptions come from form input, so defuse it.
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export function toCsv(items: Initiative[]): string {
  return [COLS.join(","), ...items.map((i) => COLS.map((c) => cell(i[c])).join(","))].join("\r\n");
}
