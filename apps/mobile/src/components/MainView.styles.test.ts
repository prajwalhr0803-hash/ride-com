import { describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  StyleSheet: { create: (styles: unknown) => styles },
}));

import { mainViewStyles } from "./MainView.styles";

describe("mainViewStyles", () => {
  it("keeps the active-ride banner out of the map search row", () => {
    expect(mainViewStyles.rideBanner).toMatchObject({
      position: "absolute",
      zIndex: 30,
    });
    expect(mainViewStyles.rideBanner).not.toHaveProperty("top");
    expect(mainViewStyles.guidance).toHaveProperty("top");
  });
});
