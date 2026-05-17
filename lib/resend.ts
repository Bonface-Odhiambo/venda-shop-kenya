import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY!);

export function requireEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}
