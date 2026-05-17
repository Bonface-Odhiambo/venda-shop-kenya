import { NextResponse } from "next/server";
import { resend, requireEnv } from "@/lib/resend";
import { verifyEmailHtml } from "@/lib/emailTemplates";

export async function POST(req: Request) {
  const { email, token } = await req.json();
  if (!email || !token) {
    return NextResponse.json({ error: "email and token required" }, { status: 400 });
  }

  const from = requireEnv("EMAIL_FROM");
  const appUrl = requireEnv("NEXT_PUBLIC_APP_URL");

  const verifyUrl =
    `${appUrl}/verify-email?` +
    `token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;

  await resend.emails.send({
    from,
    to: [email],
    subject: "Confirm your Vendachain email",
    html: verifyEmailHtml(verifyUrl),
  });

  return NextResponse.json({ ok: true });
}
