export const REQUEST_STATUSES = ["Open", "Planned", "Done"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export type FeatureRequest = {
  id: number;
  title: string;
  description: string | null;
  votes: number;
  status: RequestStatus;
  createdAt: string; // ISO-8601
};

export type NewFeatureRequest = {
  title: string;
  description: string | null;
};

/**
 * The only way the app reads or writes data.
 * Implementations: memory.ts (default, tests) and postgres.ts (when DATABASE_URL is set).
 */
export interface FeedbackStore {
  /** All requests, most votes first; ties broken by newest first. */
  list(): Promise<FeatureRequest[]>;
  get(id: number): Promise<FeatureRequest | null>;
  /** Creates an Open request. */
  create(input: NewFeatureRequest): Promise<FeatureRequest>;
  /** Adds one vote. Returns the updated request, or null if it does not exist. */
  upvote(id: number): Promise<FeatureRequest | null>;
  /** Removes one vote. Returns the updated request, or null if it does not exist. */
  removeVote(id: number): Promise<FeatureRequest | null>;
}
