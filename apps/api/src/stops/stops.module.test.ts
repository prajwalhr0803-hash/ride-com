import "reflect-metadata";

import { StopsController } from "./stops.controller";
import { StopsModule } from "./stops.module";
import { StopsService } from "./stops.service";

describe("StopsModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", StopsModule)).toContain(
      StopsController,
    );
    expect(Reflect.getMetadata("providers", StopsModule)).toContain(
      StopsService,
    );
  });
});
