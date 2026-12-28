import { describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
}));

import { rideMapStyles } from "./RideMap.styles";

describe("rideMapStyles", () => {
  it("keeps the recenter control sized as a separate map action", () => {
    expect(rideMapStyles.recenterButton).toMatchObject({
      position: "absolute",
      width: 44,
      height: 44,
    });
  });
});
