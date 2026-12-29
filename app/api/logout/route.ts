import { handle, ok } from "@/lib/api";
import { destroySession } from "@/lib/auth";

export function POST(req: Request) {
  return handle(req, async () => {
    await destroySession();
    return ok({ next: "/" });
  });
}
