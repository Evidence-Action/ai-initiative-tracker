import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv } from "../lib/csv.ts";
import { brainFromRows, categoriesFromRows, sourcesFromRows } from "../lib/parse.ts";

test("csv: quotes are doubled and formula starters are defused", () => {
  const out = toCsv([{ id: "AI-1", title: 'Say "hi"', description: "=HYPERLINK(1)", stage: "Idea", region: "India", team: "T", family: "", scoping: "", country: "", programType: "", aiType: "", sources: [] }]);
  assert.match(out, /"Say ""hi"""/);
  assert.match(out, /"'=HYPERLINK\(1\)"/);
});

test("categories: column A names a list, column B holds its values", () => {
  const rows = [["Region", "Africa"], ["", "Asia"], ["Country", "India"], ["", "Kenya"], ["", ""]];
  assert.deepEqual(categoriesFromRows(rows), { region: ["Africa", "Asia"], country: ["India", "Kenya"] });
  assert.equal(categoriesFromRows([]), null);
});

test("brain: rows need an id like AI-12; wrong headers give null", () => {
  const rows = [["Idea ID", "Idea", "Region", "Stage"], ["AI-1", "Triage bot", "India", "Pod"], ["junk", "x", "", ""]];
  const out = brainFromRows(rows)!;
  assert.equal(out.length, 1);
  assert.equal(out[0].stage, "Piloting");
  assert.equal(brainFromRows([["a", "b"]]), null);
});

test("sources: keyed by code, bad rows and wrong headers are ignored", () => {
  const rows = [["Source code", "Source", "Folder", "Link", "Kind"], ["S01", "Notes", "Top level", "https://x.test/a", "Ideation notes"], ["??", "x", "", "", ""]];
  assert.deepEqual(sourcesFromRows(rows), { S01: { title: "Notes", url: "https://x.test/a", kind: "Ideation notes" } });
  assert.equal(sourcesFromRows([["a", "b"]]), null);
});

import { isTeam } from "../lib/roles.ts";
import { checkUpload, MAX_UPLOAD } from "../lib/upload.ts";
import { forRequester, requestFromForm } from "../lib/requestForm.ts";

test("roles: team is an email allow-list, case-insensitive; empty list means nobody", () => {
  assert.equal(isTeam("Ann@EvidenceAction.org", "bob@evidenceaction.org, ann@evidenceaction.org"), true);
  assert.equal(isTeam("zed@evidenceaction.org", "ann@evidenceaction.org"), false);
  assert.equal(isTeam("ann@evidenceaction.org", ""), false);
});

test("request form: server sets email and id, body can't override them, bad input is refused", () => {
  const ok = requestFromForm({ title: "Notes bot", body: "Summarize our weekly calls.", region: "Global", email: "evil@x.org", id: "REQ-hack" }, "Ann@EvidenceAction.org", "REQ-abc123");
  assert.ok(typeof ok !== "string");
  if (typeof ok !== "string") { assert.equal(ok.email, "ann@evidenceaction.org"); assert.equal(ok.id, "REQ-abc123"); assert.equal(ok.name, "ann"); }
  assert.equal(typeof requestFromForm({ title: "x", body: "long enough body", region: "Global" }, "a@b.org", "REQ-1"), "string");
  assert.equal(typeof requestFromForm({ title: "Fine", body: "long enough body", region: "Mars" }, "a@b.org", "REQ-1"), "string");
});

test("requester view: only their own requests, with status and the team's note", () => {
  const mk = (id: string, email: string) => ({ id, submitted: "2026-12-01T10:00:00.000Z", title: id, body: "", name: "", email, team: "", region: "Global", country: "", neededBy: "", hours: "", reach: "", sensitive: "" });
  const dec = { "REQ-a": { requestId: "REQ-a", status: "hold" as const, owner: "", effort: "" as const, note: "Waiting on budget", decidedBy: "t@x.org", decidedAt: "" } };
  const out = forRequester([mk("REQ-a", "Ann@x.org"), mk("REQ-b", "bob@x.org")], dec, "ann@x.org");
  assert.equal(out.length, 1);
  assert.deepEqual([out[0].status, out[0].note], ["hold", "Waiting on budget"]);
  assert.equal("decidedBy" in out[0], false);
});

test("uploads: only real PDF and docx, within the size limit", () => {
  const pdf = Buffer.from("%PDF-1.7 hello");
  const docx = Buffer.concat([Buffer.from("PK\x03\x04"), Buffer.from("...word/document.xml...")]);
  assert.deepEqual(checkUpload("Example one.pdf", pdf), { name: "Example one.pdf" });
  assert.deepEqual(checkUpload("brief.DOCX", docx), { name: "brief.DOCX" });
  assert.equal(typeof checkUpload("run.exe", pdf), "string");               // wrong type
  assert.equal(typeof checkUpload("fake.pdf", Buffer.from("MZ binary")), "string"); // named .pdf but isn't
  assert.equal(typeof checkUpload("fake.docx", Buffer.from("PK\x03\x04 but a plain zip")), "string"); // zip without a Word document
  assert.equal(typeof checkUpload("empty.pdf", Buffer.alloc(0)), "string");
  assert.equal(typeof checkUpload("big.pdf", Buffer.concat([pdf, Buffer.alloc(MAX_UPLOAD)])), "string");
  assert.equal((checkUpload("../../x y.pdf", pdf) as { name: string }).name.includes("/"), false);
});
