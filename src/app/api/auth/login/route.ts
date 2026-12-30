import { NextRequest, NextResponse } from "next/server";
import { isHttpsRequest, setDemoSessionCookie } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { loginSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login input." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Invalid email or password." },
          { status: 401 }
        );
      }
      const user = await getStore().getUserById(data.user.id);
      if (!user) {
        return NextResponse.json(
          { error: "Account profile not found. Contact your placement admin." },
          { status: 404 }
        );
      }
      return NextResponse.json({ user, mode: "supabase" });
    }

    // Local Demo Mode
    const user = await getStore().authenticateDemoUser(email, password);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password. Use the synthetic demo buttons or create a student account." },
        { status: 401 }
      );
    }
    const res = NextResponse.json({ user, mode: "demo" });
    setDemoSessionCookie(res, user, isHttpsRequest(req));
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
