import { describe, expect, it } from "vitest";

import { ageLabel, isLinkGone, parseToken } from "./watch";

describe("parseToken", () => {
  it("reads token from /watch/<token>", () => {
    expect(parseToken("/watch/abc123", "")).toBe("abc123");
  });

  it("reads token from query string", () => {
    expect(parseToken("/", "?token=xyz")).toBe("xyz");
  });

  it("returns null when no token present", () => {
    expect(parseToken("/", "")).toBeNull();
  });
});

describe("isLinkGone", () => {
  it("treats 404 and 410 as gone, others as transient", () => {
    expect(isLinkGone(404)).toBe(true);
    expect(isLinkGone(410)).toBe(true);
    expect(isLinkGone(200)).toBe(false);
    expect(isLinkGone(500)).toBe(false);
  });
});

describe("ageLabel", () => {
  it("formats seconds, minutes and hours", () => {
    expect(ageLabel(5)).toBe("5s ago");
    expect(ageLabel(300)).toBe("5m ago");
    expect(ageLabel(7200)).toBe("2h ago");
  });
});
