import "server-only";
import { NextResponse } from "next/server";
import { currentUser, teamUser } from "./auth";
import { storeReady } from "./store";

/** For write requests: needs a database, a same-origin request and a signed-in user. Returns the user's email, or the error response. */
export async function writeGuard(req: Request): Promise<{ user: string } | NextResponse> {
  if (!storeReady()) return NextResponse.json({ error: "Saving isn't set up yet (no DATABASE_URL)." }, { status: 503 });
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let sameOrigin = false;
  try { sameOrigin = !!origin && !!host && new URL(origin).host === host; } catch { /* "null" origin */ }
  if (!sameOrigin) return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  return { user };
}

/** writeGuard plus: only the AI team may continue. */
export async function teamGuard(req: Request) {
  const g = await writeGuard(req);
  if (g instanceof NextResponse) return g;
  return teamUser(g.user) ? g : NextResponse.json({ error: "Only the AI team can do this." }, { status: 403 });
}

export function clean(v: unknown, max = 200): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
