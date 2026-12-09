import { compareRequests } from "./sort";
import type { FeatureRequest, FeedbackStore, NewFeatureRequest } from "./types";

/** In-process store. Used when DATABASE_URL is not set, and in every test. */
export class MemoryStore implements FeedbackStore {
  private rows = new Map<number, FeatureRequest>();
  private nextId = 1;

  constructor(seed: Array<NewFeatureRequest & { votes?: number }> = []) {
    for (const item of seed) {
      const row = this.insert(item);
      row.votes = item.votes ?? 0;
    }
  }

  async list(): Promise<FeatureRequest[]> {
    return [...this.rows.values()].map((r) => ({ ...r })).sort(compareRequests);
  }

  async get(id: number): Promise<FeatureRequest | null> {
    const row = this.rows.get(id);
    return row ? { ...row } : null;
  }

  async create(input: NewFeatureRequest): Promise<FeatureRequest> {
    return { ...this.insert(input) };
  }

  async upvote(id: number): Promise<FeatureRequest | null> {
    return this.changeVotes(id, +1);
  }

  async removeVote(id: number): Promise<FeatureRequest | null> {
    return this.changeVotes(id, -1);
  }

  private insert(input: NewFeatureRequest): FeatureRequest {
    const row: FeatureRequest = {
      id: this.nextId++,
      title: input.title,
      description: input.description,
      votes: 0,
      createdAt: new Date().toISOString(),
    };
    this.rows.set(row.id, row);
    return row;
  }

  private changeVotes(id: number, delta: number): FeatureRequest | null {
    const row = this.rows.get(id);
    if (!row) return null;
    row.votes = Math.max(0, row.votes + delta);
    return { ...row };
  }
}
