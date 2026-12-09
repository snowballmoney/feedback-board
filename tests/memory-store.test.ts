import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/store/memory";

describe("MemoryStore", () => {
  it("starts empty", async () => {
    expect(await new MemoryStore().list()).toEqual([]);
  });

  it("creates a request with zero votes and an id", async () => {
    const store = new MemoryStore();
    const created = await store.create({ title: "Dark mode", description: null });
    expect(created).toMatchObject({ id: 1, title: "Dark mode", description: null, votes: 0 });
    expect(new Date(created.createdAt).toString()).not.toBe("Invalid Date");
  });

  it("upvotes a request", async () => {
    const store = new MemoryStore();
    const { id } = await store.create({ title: "Dark mode", description: null });
    await store.upvote(id);
    const updated = await store.upvote(id);
    expect(updated?.votes).toBe(2);
    expect((await store.get(id))?.votes).toBe(2);
  });

  it("removes a vote", async () => {
    const store = new MemoryStore();
    const { id } = await store.create({ title: "Dark mode", description: null });
    await store.upvote(id);
    await store.upvote(id);
    const updated = await store.removeVote(id);
    expect(updated?.votes).toBe(1);
  });

  it("keeps a request at zero after repeated vote removals", async () => {
    const store = new MemoryStore();
    const { id, votes } = await store.create({ title: "Dark mode", description: null });
    expect(votes).toBe(0);
    expect((await store.removeVote(id))?.votes).toBe(0);

    await store.upvote(id);
    expect((await store.removeVote(id))?.votes).toBe(0);
    expect((await store.removeVote(id))?.votes).toBe(0);
    expect((await store.get(id))?.votes).toBe(0);
  });

  it("returns null when voting on a missing request", async () => {
    const store = new MemoryStore();
    expect(await store.upvote(99)).toBeNull();
    expect(await store.removeVote(99)).toBeNull();
    expect(await store.get(99)).toBeNull();
  });

  it("lists requests sorted by votes, most first", async () => {
    const store = new MemoryStore();
    const low = await store.create({ title: "Low", description: null });
    const high = await store.create({ title: "High", description: null });
    await store.upvote(high.id);
    await store.upvote(high.id);
    await store.upvote(low.id);
    const titles = (await store.list()).map((r) => r.title);
    expect(titles).toEqual(["High", "Low"]);
  });

  it("does not let callers mutate stored rows through returned objects", async () => {
    const store = new MemoryStore();
    const created = await store.create({ title: "Dark mode", description: null });
    created.votes = 100;
    (await store.list())[0].title = "changed";
    expect(await store.get(created.id)).toMatchObject({ title: "Dark mode", votes: 0 });
  });

  it("accepts seed data with votes", async () => {
    const store = new MemoryStore([
      { title: "Seeded", description: "From seed", votes: 5 },
    ]);
    expect(await store.list()).toMatchObject([{ title: "Seeded", votes: 5 }]);
  });
});
