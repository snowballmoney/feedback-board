import postgres from "postgres";
import type { FeatureRequest, FeedbackStore, NewFeatureRequest } from "./types";

/**
 * Schema statements, run in order once per server instance before the first query.
 * Every statement MUST be idempotent (IF NOT EXISTS). To add a column later, append e.g.
 *   `ALTER TABLE feature_requests ADD COLUMN IF NOT EXISTS my_col TEXT NOT NULL DEFAULT 'x'`
 */
export const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS feature_requests (
     id          SERIAL PRIMARY KEY,
     title       TEXT        NOT NULL,
     description TEXT,
     votes       INTEGER     NOT NULL DEFAULT 0,
     created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `ALTER TABLE feature_requests ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Open'
     CHECK (status IN ('Open', 'Planned', 'Done'))`,
];

type Row = {
  id: number;
  title: string;
  description: string | null;
  votes: number;
  status: FeatureRequest["status"];
  created_at: Date;
};

function toRequest(row: Row): FeatureRequest {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    votes: row.votes,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

const COLUMNS = "id, title, description, votes, status, created_at";

/** Postgres store (e.g. Neon on Vercel). Used when DATABASE_URL is set. */
export class PostgresStore implements FeedbackStore {
  private sql: postgres.Sql;
  private ready: Promise<void> | null = null;

  constructor(databaseUrl: string) {
    // prepare: false keeps this compatible with poolers such as Neon's pgbouncer endpoint.
    this.sql = postgres(databaseUrl, { max: 1, prepare: false, onnotice: () => {} });
  }

  private ensureSchema(): Promise<void> {
    if (!this.ready) {
      this.ready = (async () => {
        for (const statement of SCHEMA_STATEMENTS) {
          await this.sql.unsafe(statement);
        }
      })().catch((err) => {
        this.ready = null; // retry on the next call
        throw err;
      });
    }
    return this.ready;
  }

  async list(): Promise<FeatureRequest[]> {
    await this.ensureSchema();
    const rows = await this.sql.unsafe<Row[]>(
      `SELECT ${COLUMNS} FROM feature_requests ORDER BY votes DESC, created_at DESC, id DESC`,
    );
    return rows.map(toRequest);
  }

  async get(id: number): Promise<FeatureRequest | null> {
    await this.ensureSchema();
    const rows = await this.sql.unsafe<Row[]>(
      `SELECT ${COLUMNS} FROM feature_requests WHERE id = $1`,
      [id],
    );
    return rows[0] ? toRequest(rows[0]) : null;
  }

  async create(input: NewFeatureRequest): Promise<FeatureRequest> {
    await this.ensureSchema();
    const rows = await this.sql.unsafe<Row[]>(
      `INSERT INTO feature_requests (title, description) VALUES ($1, $2) RETURNING ${COLUMNS}`,
      [input.title, input.description],
    );
    return toRequest(rows[0]);
  }

  async upvote(id: number): Promise<FeatureRequest | null> {
    return this.changeVotes(id, 1);
  }

  async removeVote(id: number): Promise<FeatureRequest | null> {
    return this.changeVotes(id, -1);
  }

  private async changeVotes(id: number, delta: number): Promise<FeatureRequest | null> {
    await this.ensureSchema();
    const rows = await this.sql.unsafe<Row[]>(
      `UPDATE feature_requests SET votes = votes + $2 WHERE id = $1 RETURNING ${COLUMNS}`,
      [id, delta],
    );
    return rows[0] ? toRequest(rows[0]) : null;
  }

  async close(): Promise<void> {
    await this.sql.end({ timeout: 5 });
  }
}
