import { describe, expect, it } from "vitest";
import { DESCRIPTION_MAX, TITLE_MAX, parseId, validateNewRequest } from "@/lib/validation";

describe("validateNewRequest", () => {
  it("trims title and description and turns an empty description into null", () => {
    expect(validateNewRequest({ title: "  Dark mode  ", description: "   " })).toEqual({
      ok: true,
      value: { title: "Dark mode", description: null },
    });
  });

  it("rejects missing, too short and too long titles", () => {
    expect(validateNewRequest({}).ok).toBe(false);
    expect(validateNewRequest({ title: "  a  " }).ok).toBe(false);
    expect(validateNewRequest({ title: "x".repeat(TITLE_MAX + 1) }).ok).toBe(false);
  });

  it("rejects a description that is too long or not a string", () => {
    expect(validateNewRequest({ title: "Valid", description: "x".repeat(DESCRIPTION_MAX + 1) }).ok).toBe(false);
    expect(validateNewRequest({ title: "Valid", description: 42 }).ok).toBe(false);
  });

  it("rejects non-object bodies", () => {
    expect(validateNewRequest(null).ok).toBe(false);
    expect(validateNewRequest(["title"]).ok).toBe(false);
  });
});

describe("parseId", () => {
  it("accepts positive integers only", () => {
    expect(parseId("12")).toBe(12);
    expect(parseId("0")).toBeNull();
    expect(parseId("-1")).toBeNull();
    expect(parseId("abc")).toBeNull();
    expect(parseId("1.5")).toBeNull();
  });
});
