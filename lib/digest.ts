import { daysWaiting, submittedTime } from "./merge";
import { STAGES, type Initiative, type TrackerData } from "./types";

const WEEK = 7 * 864e5;

/** Plain-text summary of what is new and waiting, ready to paste into Slack or email. */
export function digestText(d: TrackerData, items: Initiative[]): string {
  const now = Date.now();
  const pending = d.requests.filter((r) => !d.decisions[r.id]).sort((a, b) => submittedTime(a) - submittedTime(b));
  const decided = Object.values(d.decisions).filter((x) => now - Date.parse(x.decidedAt) < WEEK);
  const edited = Object.values(d.edits).filter((e) => now - Date.parse(e.updatedAt) < WEEK);
  const noOwner = items.filter((i) => i.stage !== "Idea" && !i.owner);
  const list = (rows: string[]) => (rows.length ? rows.map((r) => `- ${r}`) : ["- none"]);
  return [
    `AI initiative digest, ${new Date().toISOString().slice(0, 10)}`,
    `${items.length} initiatives: ${STAGES.map((s) => `${items.filter((i) => i.stage === s).length} ${s.toLowerCase()}`).join(", ")}`,
    "",
    `Requests waiting for review (${pending.length}), oldest first`,
    ...list(pending.map((r) => `${r.title} (${r.team || "no team"}, ${daysWaiting(r) ?? "?"} days)`)),
    "",
    `Decided in the last 7 days (${decided.length})`,
    ...list(decided.map((x) => `${d.requests.find((r) => r.id === x.requestId)?.title ?? x.requestId}: ${x.status}${x.decidedBy ? ` by ${x.decidedBy}` : ""}`)),
    "",
    `Changed in the last 7 days (${edited.length})`,
    ...list(edited.map((e) => `${items.find((i) => i.id === e.initiativeId)?.title ?? e.initiativeId}: ${[e.stage && `stage ${e.stage}`, e.impact && `impact ${e.impact}`, e.effort && `effort ${e.effort}`].filter(Boolean).join(", ") || "updated"}${e.updatedBy ? ` (${e.updatedBy})` : ""}`)),
    "",
    `Piloting or deployed with no owner (${noOwner.length})`,
    ...list(noOwner.slice(0, 10).map((i) => i.title)),
    ...(noOwner.length > 10 ? [`- and ${noOwner.length - 10} more`] : []),
  ].join("\n");
}

