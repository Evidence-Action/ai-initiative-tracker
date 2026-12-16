import { NextResponse } from "next/server";
import { clean, teamGuard } from "@/lib/guard";
import { deleteDecision, saveDecision } from "@/lib/store";
import { RATINGS, type DecisionStatus, type Rating } from "@/lib/types";

const STATUSES: DecisionStatus[] = ["approved", "rejected", "hold"];
const ID = /^REQ-[a-z0-9]{1,13}$/;

export async function POST(req: Request) {
  const guard = await teamGuard(req); if (guard instanceof NextResponse) return guard;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const requestId = clean(b.requestId, 20), status = clean(b.status, 10) as DecisionStatus;
  const owner = clean(b.owner, 120), effort = clean(b.effort, 10);
  if (!ID.test(requestId) || !STATUSES.includes(status)) return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
  if (status === "approved" && (!owner || !RATINGS.includes(effort as Rating))) return NextResponse.json({ error: "Approving needs an owner and effort" }, { status: 400 });
  await saveDecision({ requestId, status, owner, effort: (RATINGS.includes(effort as Rating) ? effort : "") as Rating | "", note: clean(b.note, 1000), decidedBy: guard.user });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const guard = await teamGuard(req); if (guard instanceof NextResponse) return guard;
  const requestId = clean(new URL(req.url).searchParams.get("id"), 20);
  if (!ID.test(requestId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await deleteDecision(requestId);
  return NextResponse.json({ ok: true });
}
