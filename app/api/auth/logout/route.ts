import { NextResponse } from "next/server";
import { SESSION, siteOrigin } from "@/lib/auth";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/", siteOrigin(req)), 303);
  res.cookies.set(SESSION, "", { maxAge: 0, path: "/" });
  return res;
}
