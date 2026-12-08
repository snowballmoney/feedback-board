import { fail, ok } from "@/lib/http";
import { getStore } from "@/lib/store";
import { validateNewRequest } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** GET /api/requests — all requests, most votes first. */
export async function GET(): Promise<Response> {
  const requests = await getStore().list();
  return ok(requests);
}

/** POST /api/requests — body: { title, description? }. */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Request body must be valid JSON.", 400);
  }

  const result = validateNewRequest(body);
  if (!result.ok) return fail(result.error, 400);

  const created = await getStore().create(result.value);
  return ok(created, 201);
}
