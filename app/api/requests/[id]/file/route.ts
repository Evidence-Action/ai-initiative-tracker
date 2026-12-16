import { currentUser, teamUser } from "@/lib/auth";
import { loadFile, loadRequests } from "@/lib/store";
import { FILE_TYPES } from "@/lib/upload";

// Download an example file. Only the AI team and the person who sent the request may open it.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return new Response("Please sign in.", { status: 401 });
  const { id } = await params;
  const r = (await loadRequests()).find((x) => x.id === id);
  if (!r?.fileName || !(teamUser(user) || r.email.toLowerCase() === user.toLowerCase())) return new Response("Not found", { status: 404 });
  const data = await loadFile(id);
  if (!data) return new Response("Not found", { status: 404 });
  const ext = r.fileName.toLowerCase().split(".").pop() ?? "";
  return new Response(new Uint8Array(data), { headers: {
    "Content-Type": FILE_TYPES[ext] ?? "application/octet-stream",
    "Content-Disposition": `attachment; filename="${r.fileName.replace(/"/g, "")}"`, // always a download, never rendered in the page
    "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
  } });
}
