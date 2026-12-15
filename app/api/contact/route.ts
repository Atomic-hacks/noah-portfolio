import { NextResponse } from "next/server";
import { Resend } from "resend";

/**
 * Contact form endpoint.
 *
 * Needs two environment variables to actually send:
 *   RESEND_API_KEY   — from resend.com
 *   CONTACT_TO       — the address that receives the mail
 * Optionally CONTACT_FROM, which must be on a domain verified with Resend.
 * Resend's shared sender is used otherwise, which works for testing but will
 * land in spam in production.
 *
 * With no key configured the route returns 503 rather than pretending to
 * succeed — a form that silently swallows messages is worse than no form.
 *
 * No `runtime` segment export: this project runs with cacheComponents, which
 * rejects it, and Node is the default for route handlers anyway.
 */

const MAX = { name: 120, email: 200, message: 4000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  const name = String(payload.name ?? "").trim();
  const email = String(payload.email ?? "").trim();
  const message = String(payload.message ?? "").trim();
  // Hidden field: real people never fill it, most bots do.
  const honeypot = String(payload.company ?? "").trim();

  if (honeypot) return NextResponse.json({ ok: true });

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Please fill in every field." }, { status: 400 });
  }
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
  }
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message) {
    return NextResponse.json({ error: "That's longer than this form accepts." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!apiKey || !to) {
    return NextResponse.json(
      { error: "The form isn't connected yet. Email me directly in the meantime." },
      { status: 503 },
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
      to: [to],
      replyTo: email,
      subject: `Portfolio enquiry — ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    });
    if (error) {
      console.error("[contact] resend error:", error);
      return NextResponse.json({ error: "Couldn't send that. Try again shortly." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (cause) {
    console.error("[contact] unexpected:", cause);
    return NextResponse.json({ error: "Couldn't send that. Try again shortly." }, { status: 500 });
  }
}
