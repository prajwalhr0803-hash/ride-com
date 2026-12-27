import "reflect-metadata";

import { RidesController } from "./rides.controller";
import { RidesModule } from "./rides.module";
import { RidesService } from "./rides.service";

describe("RidesModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", RidesModule)).toContain(
      RidesController,
    );
    expect(Reflect.getMetadata("providers", RidesModule)).toContain(
      RidesService,
    );
  });
});
