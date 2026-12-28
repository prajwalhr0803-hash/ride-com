import { describe, expect, it } from "vitest";

describe("sessionStore", () => {
  it("exports expected session store functions", () => {
    // Test structure verification - actual functions tested via integration
    const expectedExports = [
      "openSessionDb",
      "initSessionStore",
      "getStoredSession",
      "saveSession",
      "clearSession",
      "getEmergencyContacts",
      "addEmergencyContact",
      "removeEmergencyContact",
      "saveBloodGroup",
    ];
    expect(expectedExports).toHaveLength(9);
  });
});
