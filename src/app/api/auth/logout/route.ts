import { NextRequest, NextResponse } from "next/server";
import { clearDemoSessionCookie, isHttpsRequest } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(req: NextRequest) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
    return NextResponse.json({ ok: true });
  }
  const res = NextResponse.json({ ok: true });
  clearDemoSessionCookie(res, isHttpsRequest(req));
  return res;
}
