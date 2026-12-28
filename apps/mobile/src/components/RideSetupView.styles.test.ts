import { describe, expect, it } from "vitest";

import { rideSetupViewStyles } from "./RideSetupView.styles";

describe("ride setup view styles", () => {
  it("exports background and card colors", () => {
    expect(rideSetupViewStyles.root.backgroundColor).toBe("#0c1114");
    expect(rideSetupViewStyles.brandMark.backgroundColor).toBe("#d5ea72");
  });

  it("exports font size tokens", () => {
    expect(rideSetupViewStyles.title.fontSize).toBe(36);
    expect(rideSetupViewStyles.subtitle.fontSize).toBe(16);
  });

  it("exports radius tokens", () => {
    expect(rideSetupViewStyles.brandMark.borderRadius).toBe(6);
    expect(rideSetupViewStyles.inputRow.borderRadius).toBe(8);
  });

  it("exports spacing tokens", () => {
    expect(rideSetupViewStyles.content.paddingHorizontal).toBe(24);
    expect(rideSetupViewStyles.content.paddingVertical).toBe(32);
  });
});
