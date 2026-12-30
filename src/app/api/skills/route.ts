import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { getStore } from "@/lib/store";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const store = getStore();
  const [skills, resources] = await Promise.all([
    store.listSkills(),
    store.listResources(),
  ]);
  return NextResponse.json({ skills, resources });
}
