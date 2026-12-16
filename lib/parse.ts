import type { Initiative, Source } from "./types";

// Parsers ported from the Claude artifact so the website reads the same sheets the same way.

export function normRegion(r: string): string {
  const t = String(r || "").toLowerCase();
  if (/asia|india/.test(t)) return "India";
  if (/africa|kenya|nigeria|malawi|ethiopia|liberia|cameroon|drc/.test(t)) return "Africa";
  if (/us|grs|growth|america/.test(t)) return "US/GRS";
  return "Global";
}

export function aiType(text: string): string {
  const t = String(text || "").toLowerCase();
  const rules: [string, RegExp][] = [
    ["Chatbot/Q&A", /chatbot|\bbot\b|q&a|helpline|copilot|assistant|answer/],
    ["Automated Comms/Alerts", /alert|reminder|\bivr\b|notif|whatsapp|\bsms\b|nudg/],
    ["Dashboard/Data Viz", /dashboard|visuali|\bmaps?\b|scorecard/],
    ["Training/Enablement", /training|learning|onboarding|coaching/],
    ["Document Drafting", /draft|generator|letter|newsletter|proposal|writing|narrative|commentary|stories|story/],
    ["Knowledge Assistant/Search", /knowledge|search|repository|library|evidence review|literature/],
    ["Workflow/Process Automation", /automat|triage|\bocr\b|pipeline|workflow|routing|digitis|digitiz|photo-to|register|reconcil|tracker|portal/],
  ];
  for (const [name, rx] of rules) if (rx.test(t)) return name;
  return "Data QA/Analysis";
}

/** AI Team Brain sheet rows -> initiatives. Returns null if the headers don't match. */
export function brainFromRows(grid: string[][]): Initiative[] | null {
  if (!grid.length) return null;
  const h = grid[0].map((x) => String(x || "").toLowerCase().trim());
  const col = (rx: RegExp) => h.findIndex((x) => rx.test(x));
  const ci = {
    id: col(/idea id/), idea: col(/^idea$/), desc: col(/short description|description/), fam: col(/idea family|family/),
    region: col(/^region/), country: col(/^country/), pi: col(/program\/internal|internal/), dept: col(/department/),
    prog: col(/^program$/), stage: col(/^stage/), links: col(/links|sources/),
  };
  if (ci.id < 0 || ci.idea < 0) return null;
  const out: Initiative[] = [];
  for (const r of grid.slice(1)) {
    const get = (k: keyof typeof ci) => (ci[k] >= 0 ? String(r[ci[k]] ?? "").trim() : "");
    const id = get("id");
    if (!/^[A-Za-z]+-\d+/.test(id)) continue;
    const pi = get("pi"), stage = get("stage");
    out.push({
      id, title: get("idea"), description: get("desc"), region: normRegion(get("region")),
      team: get("prog") || get("dept") || (/internal/i.test(pi) ? "Internal" : "Program"),
      stage: /pod/i.test(stage) ? "Piloting" : "Idea", family: get("fam"), scoping: stage, country: get("country"),
      programType: pi, aiType: aiType(`${get("idea")} ${get("desc")}`), sources: get("links").match(/S\d+/g) ?? [],
    });
  }
  return out.length ? out : null;
}

/** "Sources" tab of the Brain sheet (Source code, Source, Folder, Link, Kind) -> sources by code. Null if the headers don't match. */
export function sourcesFromRows(grid: string[][]): Record<string, Source> | null {
  if (!grid.length) return null;
  const h = grid[0].map((x) => String(x || "").toLowerCase().trim());
  const col = (rx: RegExp) => h.findIndex((x) => rx.test(x));
  const c = { code: col(/^source code$/), title: col(/^source$/), url: col(/^link/), kind: col(/^kind/) };
  if (c.code < 0 || c.title < 0 || c.url < 0) return null;
  const out: Record<string, Source> = {};
  for (const r of grid.slice(1)) {
    const code = String(r[c.code] ?? "").trim();
    if (/^S\d+$/.test(code)) out[code] = { title: String(r[c.title] ?? "").trim(), url: String(r[c.url] ?? "").trim(), kind: c.kind >= 0 ? String(r[c.kind] ?? "").trim() : "" };
  }
  return Object.keys(out).length ? out : null;
}

/** "Categories" tab: column A names a list on its first row, column B holds the values (e.g. Country -> India, Kenya...). */
export function categoriesFromRows(grid: string[][]): Record<string, string[]> | null {
  const out: Record<string, string[]> = {};
  let key = "";
  for (const r of grid) {
    key = String(r[0] ?? "").trim().toLowerCase() || key;
    const v = String(r[1] ?? "").trim();
    if (key && v) (out[key] ??= []).push(v);
  }
  return Object.keys(out).length ? out : null;
}
