import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { setStore } from "@/lib/store";
import { MemoryStore } from "@/lib/store/memory";
import type { FeatureRequest } from "@/lib/store/types";

vi.mock("@/app/components/NewRequestForm", () => ({ NewRequestForm: () => null }));
vi.mock("@/app/components/VoteControls", () => ({ VoteControls: () => null }));

const requests = ([
  { id: 1, title: "Keyboard shortcuts", status: "Open", votes: 5 },
  { id: 2, title: "Dark mode", status: "Planned", votes: 3 },
  { id: 3, title: "Email digest", status: "Done", votes: 1 },
] satisfies Pick<FeatureRequest, "id" | "title" | "status" | "votes">[]).map((request) => ({
  ...request,
  description: null,
  createdAt: "2026-01-01T00:00:00Z",
}));

afterEach(() => setStore(undefined));

it.each([
  { status: undefined, selected: "All" },
  { status: "All", selected: "All" },
  { status: "Open", selected: "Open" },
  { status: "Planned", selected: "Planned" },
  { status: "Done", selected: "Done" },
  { status: "invalid", selected: "All" },
  { status: ["Open", "Done"], selected: "All" },
])("renders the board with status $status", async ({ status, selected }) => {
  const store = new MemoryStore();
  vi.spyOn(store, "list").mockResolvedValue(requests);
  setStore(store);

  const html = renderToStaticMarkup(await Home({ searchParams: Promise.resolve({ status }) }));

  expect(html).toMatch(new RegExp(`aria-current="true"[^>]*>${selected}</a>`));
  for (const request of requests) {
    if (selected === "All" || selected === request.status) {
      expect(html).toContain(`>${request.title}</h3>`);
      expect(html).toContain(`>${request.status}</p>`);
    } else {
      expect(html).not.toContain(request.title);
    }
  }
});
