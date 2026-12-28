import "reflect-metadata";

import { PulloverController } from "./pullover.controller";
import { PulloverModule } from "./pullover.module";
import { PulloverService } from "./pullover.service";

describe("PulloverModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", PulloverModule)).toContain(
      PulloverController,
    );
    expect(Reflect.getMetadata("providers", PulloverModule)).toContain(
      PulloverService,
    );
  });
});
