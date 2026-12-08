import { fail, ok } from "@/lib/http";
import { getStore } from "@/lib/store";
import { parseId } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

/** POST /api/requests/:id/vote — add one vote. */
export async function POST(_request: Request, context: Context): Promise<Response> {
  const id = parseId((await context.params).id);
  if (id === null) return fail("Invalid request id.", 400);

  const updated = await getStore().upvote(id);
  if (!updated) return fail("Request not found.", 404);
  return ok(updated);
}

/** DELETE /api/requests/:id/vote — remove one vote. */
export async function DELETE(_request: Request, context: Context): Promise<Response> {
  const id = parseId((await context.params).id);
  if (id === null) return fail("Invalid request id.", 400);

  const updated = await getStore().removeVote(id);
  if (!updated) return fail("Request not found.", 404);
  return ok(updated);
}
