import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { writeGuard } from "@/lib/guard";
import { requestFromForm } from "@/lib/requestForm";
import { loadRequests, saveRequest } from "@/lib/store";
import { MAX_UPLOAD, checkUpload } from "@/lib/upload";

const PER_HOUR = 10; // shortcut: counted from stored requests, good enough to stop a runaway script; use a real rate limiter if abused

// Sent as multipart form data so an example file (PDF or .docx) can come with the text fields.
export async function POST(req: Request) {
  const guard = await writeGuard(req); if (guard instanceof NextResponse) return guard;
  if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD + 64 * 1024) return NextResponse.json({ error: "The file is too big. The limit is 4 MB." }, { status: 413 });
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Couldn't read the form." }, { status: 400 });
  const r = requestFromForm(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")), guard.user, `REQ-${randomUUID().replace(/-/g, "").slice(0, 12)}`);
  if (typeof r === "string") return NextResponse.json({ error: r }, { status: 400 });

  let file: { data: Buffer } | undefined;
  const f = form.get("file");
  if (f instanceof File && f.size > 0) {
    const data = Buffer.from(await f.arrayBuffer()), ok = checkUpload(f.name, data);
    if (typeof ok === "string") return NextResponse.json({ error: ok }, { status: 400 });
    r.fileName = ok.name; file = { data };
  }

  const recent = (await loadRequests()).filter((x) => x.email === r.email && Date.now() - Date.parse(x.submitted) < 36e5).length;
  if (recent >= PER_HOUR) return NextResponse.json({ error: "Too many requests in the last hour. Please try again later." }, { status: 429 });
  await saveRequest(r, file);
  return NextResponse.json({ ok: true, id: r.id });
}
