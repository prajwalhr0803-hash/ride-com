import { describe, expect, it } from "vitest";

import { stopListPanelStyles } from "./StopListPanel.styles";
import { colors, radii, spacing } from "../design/styles";

describe("StopListPanel styles", () => {
  it("exports a styles object with expected keys", () => {
    expect(stopListPanelStyles).toBeDefined();
    expect(stopListPanelStyles.panel).toBeDefined();
    expect(stopListPanelStyles.button).toBeDefined();
    expect(stopListPanelStyles.searchInput).toBeDefined();
    expect(stopListPanelStyles.stopRow).toBeDefined();
    expect(stopListPanelStyles.stopIcon).toBeDefined();
    expect(stopListPanelStyles.orderBadge).toBeDefined();
  });

  it("button has primary background color", () => {
    expect(stopListPanelStyles.button.backgroundColor).toBe(colors.primary);
  });

  it("panel has dark background", () => {
    expect(stopListPanelStyles.panel.backgroundColor).toBe(colors.card);
    expect(stopListPanelStyles.content.padding).toBe(spacing[4]);
  });

  it("stopIcon has icon size and radius", () => {
    expect(stopListPanelStyles.stopIcon.width).toBe(36);
    expect(stopListPanelStyles.stopIcon.height).toBe(36);
    expect(stopListPanelStyles.stopIcon.borderRadius).toBe(radii.md);
  });

  it("orderBadge has badge styling", () => {
    expect(stopListPanelStyles.orderBadge.borderRadius).toBe(radii.sm);
  });
});
