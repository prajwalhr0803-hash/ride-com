import { describe, expect, it } from "vitest";
import { buildViewerLink } from "./viewerLink";

describe("buildViewerLink", () => {
  it("builds /watch/<token> on the default spectator dev origin", () => {
    expect(buildViewerLink("abc123")).toBe("http://localhost:5173/watch/abc123");
  });

  it("uses the configured base and trims trailing slashes", () => {
    expect(buildViewerLink("tok", "https://spectate.example.com/")).toBe(
      "https://spectate.example.com/watch/tok",
    );
  });
});
