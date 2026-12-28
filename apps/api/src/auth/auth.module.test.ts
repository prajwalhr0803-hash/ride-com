import "reflect-metadata";

import { AuthController } from "./auth.controller";
import { AuthModule } from "./auth.module";
import { AuthService } from "./auth.service";

describe("AuthModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", AuthModule)).toContain(
      AuthController,
    );
    expect(Reflect.getMetadata("providers", AuthModule)).toContain(AuthService);
    expect(Reflect.getMetadata("exports", AuthModule)).toContain(AuthService);
  });
});
