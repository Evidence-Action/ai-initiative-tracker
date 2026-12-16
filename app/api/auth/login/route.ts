import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { allowedDomain, authConfigured, secureCookies, siteOrigin } from "@/lib/auth";

export async function GET(req: Request) {
  if (!authConfigured()) return NextResponse.json({ error: "Sign-in isn't set up yet." }, { status: 503 });
  const state = randomBytes(16).toString("hex");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: `${siteOrigin(req)}/api/auth/callback`,
    response_type: "code", scope: "openid email", state, hd: allowedDomain(), prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url);
  res.cookies.set("oauth_state", state, { httpOnly: true, sameSite: "lax", secure: secureCookies(), maxAge: 600, path: "/api/auth" });
  return res;
}
