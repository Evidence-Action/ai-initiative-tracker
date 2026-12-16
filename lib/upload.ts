// Example files on requests: PDF and Word (.docx) only, checked by their first bytes, not just the name.
export const MAX_UPLOAD = 4 * 1024 * 1024; // Vercel functions refuse request bodies over about 4.5 MB
export const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

/** Returns the cleaned file name, or an error message. */
export function checkUpload(name: string, data: Uint8Array): { name: string } | string {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (!(ext in FILE_TYPES)) return "Only PDF and Word (.docx) files are allowed.";
  if (!data.length) return "That file is empty.";
  if (data.length > MAX_UPLOAD) return "The file is too big. The limit is 4 MB.";
  const head = Buffer.from(data.subarray(0, 5)).toString("latin1");
  // shortcut: checks the file's signature only, it doesn't scan for malware; add a scanner if files come from outside the organization.
  const ok = ext === "pdf" ? head.startsWith("%PDF-") : head.startsWith("PK\x03\x04") && Buffer.from(data).includes("word/document.xml");
  if (!ok) return `That doesn't look like a real .${ext} file.`;
  return { name: name.replace(/[^\w. -]/g, "_").slice(-120) };
}
