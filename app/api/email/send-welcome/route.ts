import { NextResponse } from "next/server";
import { resend, requireEnv } from "@/lib/resend";
import { signupWelcomeHtml } from "@/lib/emailTemplates";

export async function POST(req: Request) {
  const { email, name } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "email required" }, { status: 400 });
  }

  await resend.emails.send({
    from: requireEnv("EMAIL_FROM"),
    to: [email],
    subject: "Your Vendachain account is ready ✅",
    html: signupWelcomeHtml(name),
  });

  return NextResponse.json({ ok: true });
}
