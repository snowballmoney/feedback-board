import type { NewFeatureRequest } from "./store";

export const TITLE_MIN = 3;
export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 1000;

export type ValidationResult =
  | { ok: true; value: NewFeatureRequest }
  | { ok: false; error: string };

/** Validates and normalises the body of POST /api/requests. */
export function validateNewRequest(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const { title, description } = body as Record<string, unknown>;

  if (typeof title !== "string") {
    return { ok: false, error: "Title is required." };
  }
  const cleanTitle = title.trim();
  if (cleanTitle.length < TITLE_MIN || cleanTitle.length > TITLE_MAX) {
    return { ok: false, error: `Title must be ${TITLE_MIN}-${TITLE_MAX} characters.` };
  }

  if (description !== undefined && description !== null && typeof description !== "string") {
    return { ok: false, error: "Description must be a string." };
  }
  const cleanDescription = typeof description === "string" ? description.trim() : "";
  if (cleanDescription.length > DESCRIPTION_MAX) {
    return { ok: false, error: `Description must be at most ${DESCRIPTION_MAX} characters.` };
  }

  return {
    ok: true,
    value: { title: cleanTitle, description: cleanDescription === "" ? null : cleanDescription },
  };
}

/** Parses a route id segment; returns null unless it is a positive integer. */
export function parseId(raw: string): number | null {
  if (!/^[1-9][0-9]{0,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id <= 2147483647 ? id : null;
}
