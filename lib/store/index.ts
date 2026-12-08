import { MemoryStore } from "./memory";
import { PostgresStore } from "./postgres";
import type { FeedbackStore } from "./types";

export type { FeatureRequest, FeedbackStore, NewFeatureRequest } from "./types";

const SAMPLE_REQUESTS = [
  { title: "Dark mode", description: "Easier on the eyes during late-night sessions.", votes: 7 },
  { title: "Keyboard shortcuts", description: "Press N to add a request, J/K to move between items.", votes: 4 },
  { title: "Email digest", description: "A weekly summary of the most-voted requests.", votes: 2 },
];

// Kept on globalThis so every route and page in the same server process shares one store.
const globalForStore = globalThis as unknown as { __feedbackStore?: FeedbackStore };

/** Returns the app's store: Postgres when DATABASE_URL is set, otherwise in-memory with sample data. */
export function getStore(): FeedbackStore {
  if (!globalForStore.__feedbackStore) {
    const url = process.env.DATABASE_URL;
    globalForStore.__feedbackStore = url ? new PostgresStore(url) : new MemoryStore(SAMPLE_REQUESTS);
  }
  return globalForStore.__feedbackStore;
}

/** Test helper: replace (or clear, with undefined) the shared store. */
export function setStore(store: FeedbackStore | undefined): void {
  globalForStore.__feedbackStore = store;
}
