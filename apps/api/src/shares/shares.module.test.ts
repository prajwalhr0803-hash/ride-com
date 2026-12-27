import "reflect-metadata";

import { SharesController } from "./shares.controller";
import { SharesModule } from "./shares.module";
import { SharesService } from "./shares.service";

describe("SharesModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", SharesModule)).toContain(
      SharesController,
    );
    expect(Reflect.getMetadata("providers", SharesModule)).toContain(
      SharesService,
    );
  });
});
