import { NextRequest, NextResponse } from "next/server";
import { isHttpsRequest, setDemoSessionCookie } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { signupSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details." },
        { status: 400 }
      );
    }

    const { fullName, email, password, branch, yearOfStudy, registerNo } = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Could not create account." },
          { status: 400 }
        );
      }

      // Role is hardcoded to 'student' server-side; client can NEVER pass 'faculty'.
      await supabase.from("users").insert({
        id: data.user.id,
        email: email.toLowerCase(),
        full_name: fullName,
        role: "student",
        department: branch,
        register_no: registerNo || null,
        is_synthetic: true,
      });

      await supabase.from("student_profiles").insert({
        user_id: data.user.id,
        branch,
        year_of_study: yearOfStudy,
        headline: "",
        bio: "",
        courses: [],
        projects: [],
      });

      const user = await getStore().getUserById(data.user.id);
      return NextResponse.json({ user, mode: "supabase" }, { status: 201 });
    }

    const user = await getStore().createDemoStudentUser({
      email,
      password,
      fullName,
      branch,
      yearOfStudy,
      registerNo,
    });
    const res = NextResponse.json({ user, mode: "demo" }, { status: 201 });
    setDemoSessionCookie(res, user, isHttpsRequest(req));
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Signup failed.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
