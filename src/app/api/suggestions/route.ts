import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { getStore } from "@/lib/store";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const statusParam = req.nextUrl.searchParams.get("status");
  const status =
    statusParam === "pending" ||
    statusParam === "approved" ||
    statusParam === "edited" ||
    statusParam === "rejected"
      ? statusParam
      : undefined;

  const store = getStore();
  if (auth.session.user.role === "faculty") {
    const suggestions = await store.listSuggestions({ status });
    return NextResponse.json({ suggestions });
  }

  // Students see ONLY their own resume suggestions.
  const suggestions = await store.listSuggestions({
    ownerType: "resume",
    studentId: auth.session.user.id,
    status,
  });
  return NextResponse.json({ suggestions });
}
