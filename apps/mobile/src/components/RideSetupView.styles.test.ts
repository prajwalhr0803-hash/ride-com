import { describe, expect, it } from "vitest";

import { rideSetupViewStyles } from "./RideSetupView.styles";

describe("ride setup view styles", () => {
  it("exports GM3 background color", () => {
    expect(rideSetupViewStyles.root.backgroundColor).toBe("#ffffff");
  });

  it("exports GM3 font sizes", () => {
    expect(rideSetupViewStyles.title.fontSize).toBe(32);
    expect(rideSetupViewStyles.subtitle.fontSize).toBe(16);
  });

  it("exports Material 3 pill radii", () => {
    expect(rideSetupViewStyles.inputRow.borderRadius).toBe(20);
    expect(rideSetupViewStyles.submit.borderRadius).toBe(9999);
  });

  it("exports spacing tokens", () => {
    expect(rideSetupViewStyles.content.paddingHorizontal).toBe(24);
    expect(rideSetupViewStyles.content.paddingVertical).toBe(32);
  });
});
