import { HealthService } from "./health.service";

describe("HealthService", () => {
  it("reports ok", () => {
    expect(new HealthService().getHealth()).toEqual({ status: "ok" });
  });
});
