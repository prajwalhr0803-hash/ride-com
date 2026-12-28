import "reflect-metadata";

import { SeparationService } from "./separation.service";
import { SeparationModule } from "./separation.module";

describe("SeparationModule", () => {
  it("declares the service provider", () => {
    expect(Reflect.getMetadata("providers", SeparationModule)).toContain(
      SeparationService,
    );
  });
});
