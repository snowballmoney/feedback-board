import type { FeatureRequest } from "./types";

/** Most votes first; ties broken by newest first, then highest id. */
export function compareRequests(a: FeatureRequest, b: FeatureRequest): number {
  if (b.votes !== a.votes) return b.votes - a.votes;
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return b.id - a.id;
}
