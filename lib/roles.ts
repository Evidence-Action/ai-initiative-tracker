// The AI team is an email allow-list (TEAM_EMAILS, comma separated). Everyone else who signs in is a requester.
export const isTeam = (email: string, list = process.env.TEAM_EMAILS ?? "") =>
  list.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean).includes(email.toLowerCase());
