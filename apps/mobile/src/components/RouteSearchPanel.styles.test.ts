import { describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  StyleSheet: { create: (styles: unknown) => styles },
}));

import { routeSearchPanelStyles } from "./RouteSearchPanel.styles";

describe("routeSearchPanelStyles", () => {
  it("keeps 44px touch targets on rows and actions", () => {
    expect(routeSearchPanelStyles.waypointRow.minHeight).toBe(44);
    expect(routeSearchPanelStyles.iconButton.width).toBe(44);
    expect(routeSearchPanelStyles.iconButton.height).toBe(44);
    expect(routeSearchPanelStyles.resultRow.minHeight).toBe(52);
  });
});
