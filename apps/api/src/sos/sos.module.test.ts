import "reflect-metadata";

import { SosController } from "./sos.controller";
import { SosModule } from "./sos.module";
import { SosService } from "./sos.service";

describe("SosModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", SosModule)).toContain(
      SosController,
    );
    expect(Reflect.getMetadata("providers", SosModule)).toContain(
      SosService,
    );
  });
});
