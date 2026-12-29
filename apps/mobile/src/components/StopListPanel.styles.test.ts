import { describe, expect, it } from "vitest";

import { stopListPanelStyles } from "./StopListPanel.styles";
import { colors, radii, spacing } from "../design/styles";

describe("StopListPanel styles", () => {
  it("exports a styles object with expected keys (no search box of its own)", () => {
    expect(stopListPanelStyles).toBeDefined();
    expect(stopListPanelStyles.panel).toBeDefined();
    expect(stopListPanelStyles.button).toBeDefined();
    expect(stopListPanelStyles.stopRowContainer).toBeDefined();
    expect(stopListPanelStyles.stopIcon).toBeDefined();
    expect(stopListPanelStyles.letterBadge).toBeDefined();
    expect("searchInput" in stopListPanelStyles).toBe(false);
  });

  it("button has primary background color and pill radius", () => {
    expect(stopListPanelStyles.button.backgroundColor).toBe(colors.primary);
    expect(stopListPanelStyles.button.borderRadius).toBe(radii.full);
  });

  it("panel has card background and padding", () => {
    expect(stopListPanelStyles.panel.backgroundColor).toBe(colors.card);
    expect(stopListPanelStyles.inner.paddingHorizontal).toBe(spacing[4]);
  });

  it("stopIcon has icon size and circular radius", () => {
    expect(stopListPanelStyles.stopIcon.width).toBe(36);
    expect(stopListPanelStyles.stopIcon.height).toBe(36);
    expect(stopListPanelStyles.stopIcon.borderRadius).toBe(radii.full);
  });

  it("letterBadge exists for stop letter display", () => {
    expect(stopListPanelStyles.letterBadge.fontWeight).toBe("700");
  });
});
