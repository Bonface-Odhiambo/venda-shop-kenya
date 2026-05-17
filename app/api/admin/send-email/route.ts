import { NextResponse } from "next/server";
import { resend, requireEnv } from "@/lib/resend";
import { adminCustomMessageHtml } from "@/lib/emailTemplates";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";

async function assertAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized - Admin access required");
  }
}

export async function POST(req: Request) {
  try {
    await assertAdmin();

    const { to, subject, message } = await req.json();
    if (!to || !subject || !message) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const from = requireEnv("EMAIL_FROM");

    await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html: adminCustomMessageHtml(subject, message),
    });

    return NextResponse.json({ ok: true, message: "Email sent successfully" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
