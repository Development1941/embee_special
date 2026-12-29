import { currentUser, type Role, type User } from "./auth";
import { MAX_UPLOAD_MB } from "./case";
import { InputError } from "./cases";

export const fail = (error: string, status = 400) => Response.json({ error }, { status });
export const ok = (data: object = {}) => Response.json({ ok: true, ...data });

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readForm(req: Request) {
  const length = Number(req.headers.get("content-length") ?? 0);
  if (!length) throw new InputError("The request was empty.");
  if (length > (MAX_UPLOAD_MB + 0.4) * 1024 * 1024) throw new InputError("The upload is too large.");
  try {
    return await req.formData();
  } catch {
    throw new InputError("The form could not be read.");
  }
}

export async function handle(req: Request, fn: () => Promise<Response>) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  try {
    return await fn();
  } catch (e) {
    if (e instanceof InputError) return fail(e.message);
    console.error(e);
    return fail("Something went wrong. Please try again.", 500);
  }
}

export function authed(req: Request, roles: Role[], fn: (user: User) => Promise<Response>) {
  return handle(req, async () => {
    const user = await currentUser();
    if (!user) return fail("Please sign in again.", 401);
    if (!roles.includes(user.role)) return fail("You do not have access to this.", 403);
    return fn(user);
  });
}

export const parseId = (id: string) => (/^\d{1,13}$/.test(id) ? Number(id) : 0);
