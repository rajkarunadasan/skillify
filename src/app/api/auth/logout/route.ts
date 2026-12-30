import { NextResponse } from "next/server";
import { clearDemoSessionCookie } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
    return NextResponse.json({ ok: true });
  }
  const res = NextResponse.json({ ok: true });
  clearDemoSessionCookie(res);
  return res;
}
