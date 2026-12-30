import { describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
}));

import { rideMapChromeStyles } from "./RideMapChrome.styles";

describe("rideMapChromeStyles", () => {
  it("covers the full map and keeps the toast above other chrome", () => {
    expect(rideMapChromeStyles.root).toMatchObject({ position: "absolute", top: 0, left: 0 });
    expect(rideMapChromeStyles.toast.zIndex).toBeGreaterThan(30);
  });
});
