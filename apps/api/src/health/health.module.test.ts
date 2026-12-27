import "reflect-metadata";

import { HealthController } from "./health.controller";
import { HealthModule } from "./health.module";
import { HealthService } from "./health.service";

describe("HealthModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", HealthModule)).toContain(
      HealthController,
    );
    expect(Reflect.getMetadata("providers", HealthModule)).toContain(
      HealthService,
    );
  });
});
