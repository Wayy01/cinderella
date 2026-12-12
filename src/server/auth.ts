import "server-only";
import { eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";

// Renamed from cb_session when the cookie moved to the /admin path, so old site-wide cookies are simply ignored.
export const SESSION_COOKIE = "cb_admin";
const SESSION_PATH = "/admin";
const SESSION_DAYS = 30;

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET!);

export type Session = { adminId: number; name: string };
type Token = Session & { version: number };

async function readToken(token: string | undefined): Promise<Token | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { adminId: Number(payload.sub), name: String(payload.name), version: Number(payload.ver) };
  } catch {
    return null;
  }
}

// The signature proves a token was issued by us; the version proves it has not been revoked
// since (password change, deleted account). Cached briefly so each request is not a query.
const VERSION_TTL_MS = 30_000;
const versions = new Map<number, { version: number | null; checkedAt: number }>();

async function currentVersion(adminId: number): Promise<number | null> {
  const cached = versions.get(adminId);
  if (cached && Date.now() - cached.checkedAt < VERSION_TTL_MS) return cached.version;

  const [row] = await db
    .select({ version: schema.admins.sessionVersion })
    .from(schema.admins)
    .where(eq(schema.admins.id, adminId));
  const version = row?.version ?? null;
  versions.set(adminId, { version, checkedAt: Date.now() });
  return version;
}

export async function createSession(session: Session & { version: number }): Promise<void> {
  const token = await new SignJWT({ name: session.name, ver: session.version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(session.adminId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());

  versions.set(session.adminId, { version: session.version, checkedAt: Date.now() });

  // Secure only when the request really came over HTTPS, so plain localhost still works.
  const isHttps = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    // The public site never needs it, so it is never sent there.
    path: SESSION_PATH,
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", { path: SESSION_PATH, maxAge: 0 });
}

export async function getSession(): Promise<Session | null> {
  const token = await readToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!token || token.version !== (await currentVersion(token.adminId))) return null;
  return { adminId: token.adminId, name: token.name };
}

export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
