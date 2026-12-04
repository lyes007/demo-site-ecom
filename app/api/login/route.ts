import { withSentinel } from "@/lib/sentinel-agent";

/**
 * Demonstration login with dummy accounts only. No session is created and the
 * password is never logged, stored or sent to Sentinel.
 */
const DEMO_ACCOUNTS: Record<string, string> = {
  demo: "demo1234",
  tester: "tester1234",
};

type LoginBody = { username?: unknown; password?: unknown };

export const POST = withSentinel(async (request: Request) => {
  let body: LoginBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!username || !password || username.length > 50 || password.length > 100) {
    return Response.json({ error: "Enter a username and password." }, { status: 400 });
  }

  if (!Object.hasOwn(DEMO_ACCOUNTS, username) || DEMO_ACCOUNTS[username] !== password) {
    return Response.json({ error: "Invalid username or password." }, { status: 401 });
  }

  return Response.json({
    ok: true,
    username,
    message: `Signed in as ${username} (demo only, no session is created).`,
  });
});
