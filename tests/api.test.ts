import { beforeEach, describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/requests/route";
import { DELETE as removeVote, POST as upvote } from "@/app/api/requests/[id]/vote/route";
import { setStore } from "@/lib/store";
import { MemoryStore } from "@/lib/store/memory";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function ctx(id: string | number) {
  return { params: Promise.resolve({ id: String(id) }) };
}

const voteRequest = () => new Request("http://localhost/api/requests/1/vote");

async function createOne(title = "Dark mode") {
  const response = await POST(jsonRequest({ title }));
  return (await response.json()).data as { id: number; votes: number };
}

beforeEach(() => {
  setStore(new MemoryStore());
});

describe("GET /api/requests", () => {
  it("returns an empty list", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [], error: null });
  });
});

describe("POST /api/requests", () => {
  it("creates a request and returns 201", async () => {
    const response = await POST(jsonRequest({ title: "  Dark mode ", description: "Please" }));
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.error).toBeNull();
    expect(body.data).toMatchObject({ title: "Dark mode", description: "Please", votes: 0 });
    expect((await (await GET()).json()).data).toHaveLength(1);
  });

  it("returns 400 for an invalid title", async () => {
    const response = await POST(jsonRequest({ title: "" }));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.data).toBeNull();
    expect(body.error).toMatch(/title/i);
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(jsonRequest("{not json"));
    expect(response.status).toBe(400);
  });
});

describe("POST/DELETE /api/requests/:id/vote", () => {
  it("upvotes and removes a vote", async () => {
    const { id } = await createOne();
    await upvote(voteRequest(), ctx(id));
    const up = await upvote(voteRequest(), ctx(id));
    expect((await up.json()).data.votes).toBe(2);

    const down = await removeVote(voteRequest(), ctx(id));
    expect(down.status).toBe(200);
    expect((await down.json()).data.votes).toBe(1);
  });

  it("returns the request with zero votes on repeated downvotes", async () => {
    const { id, votes } = await createOne();
    expect(votes).toBe(0);

    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await removeVote(voteRequest(), ctx(id));
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ data: { id, votes: 0 }, error: null });
    }
  });

  it("returns 404 for an unknown request", async () => {
    expect((await upvote(voteRequest(), ctx(999))).status).toBe(404);
    expect((await removeVote(voteRequest(), ctx(999))).status).toBe(404);
  });

  it("returns 400 for an invalid id", async () => {
    const response = await upvote(voteRequest(), ctx("abc"));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ data: null, error: "Invalid request id." });
  });
});
