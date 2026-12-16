import type { RequestItem } from "./types";

// Made-up requests for demos (set DEMO_DATA=1). They only show when no real requests exist yet.
// Ids are fixed, so decisions made during a demo stay put between reloads.

const ago = (days: number) => {
  const d = new Date(Date.now() - days * 864e5);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} 10:15:00`; // same month-first format as the Google Form
};

const base = { email: "", hours: "", reach: "", sensitive: "", country: "", neededBy: "" };

export const demoRequests = (): RequestItem[] => [
  { ...base, id: "REQ-demo1", submitted: ago(9), title: "IVR reminders for pump operators in Telangana", body: "Voice reminders so pump operators refill chlorine tablets on time, with escalation to engineers.", name: "Sample requester", team: "India Safe Water", region: "India", country: "India", neededBy: "", hours: "20", reach: "150" },
  { ...base, id: "REQ-demo2", submitted: ago(5), title: "Meeting notes summarizer for weekly team calls", body: "Summarize weekly meeting notes into decisions and action items, and post them to Slack.", name: "Sample requester", team: "Operations", region: "Global", neededBy: "" },
  { ...base, id: "REQ-demo3", submitted: ago(2), title: "Grant report drafting assistant", body: "Draft the narrative section of donor reports from our monitoring data and last year's report.", name: "Sample requester", team: "Grants and Budget", region: "US/GRS", sensitive: "No", hours: "15" },
  { ...base, id: "REQ-demo4", submitted: ago(0), title: "WhatsApp helpline for community health workers", body: "Answer common questions from community health workers about the deworming programme.", name: "Sample requester", team: "Deworm the World", region: "Africa", country: "Kenya", reach: "400" },
];
