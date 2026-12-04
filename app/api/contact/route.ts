import { withSentinel } from "@/lib/sentinel-agent";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactBody = { name?: unknown; email?: unknown; message?: unknown };

/**
 * Validates the contact form. Messages are not stored or forwarded anywhere: this
 * is a demo endpoint. Sentinel only receives the request's byte size.
 */
export const POST = withSentinel(async (request: Request) => {
  let body: ContactBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const errors: Record<string, string> = {};
  if (name.length < 1 || name.length > 100) errors.name = "Name must be 1–100 characters.";
  if (!EMAIL.test(email) || email.length > 200) errors.email = "Enter a valid email address.";
  if (message.length < 10 || message.length > 2000)
    errors.message = "Message must be 10–2000 characters.";

  if (Object.keys(errors).length > 0) {
    return Response.json({ error: "Please fix the highlighted fields.", errors }, { status: 422 });
  }

  return Response.json({ ok: true, message: "Thanks! We'll get back to you soon." });
});
