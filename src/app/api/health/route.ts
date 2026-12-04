// GET /api/health — is the site reading the Google Sheet, and if not, why?
// Safe to be public: it never returns the Apps Script URL, the key, or any content.
// Cached for 60 seconds so it can't be used to hammer the backend.

import { NextResponse } from "next/server";
import { loadContentWithStatus } from "@/content/load";

export const revalidate = 60;

export async function GET() {
  const { status } = await loadContentWithStatus(60);
  return NextResponse.json({ ...status, checkedAt: new Date().toISOString() });
}
