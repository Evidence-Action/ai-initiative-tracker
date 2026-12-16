import { NextResponse } from "next/server";
import { clean, teamGuard } from "@/lib/guard";
import { saveEdit } from "@/lib/store";
import { RATINGS, STAGES, type Rating, type Stage } from "@/lib/types";

export async function POST(req: Request) {
  const guard = await teamGuard(req); if (guard instanceof NextResponse) return guard;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const initiativeId = clean(b.initiativeId, 30);
  if (!/^[A-Za-z]+-[A-Za-z0-9]{1,13}$/.test(initiativeId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  const pick = <T extends string>(v: unknown, list: readonly T[]) => (list.includes(clean(v, 10) as T) ? (clean(v, 10) as T) : undefined);
  const clear = (Array.isArray(b.clear) ? b.clear : []).filter((k): k is string => k === "stage" || k === "impact" || k === "effort");
  await saveEdit({
    initiativeId, stage: pick<Stage>(b.stage, STAGES), impact: pick<Rating>(b.impact, RATINGS), effort: pick<Rating>(b.effort, RATINGS),
    owner: typeof b.owner === "string" ? clean(b.owner, 120) : undefined, updatedBy: guard.user,
  }, clear);
  return NextResponse.json({ ok: true });
}
