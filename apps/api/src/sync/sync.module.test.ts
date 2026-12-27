import "reflect-metadata";

import { SyncController } from "./sync.controller";
import { SyncModule } from "./sync.module";
import { SyncService } from "./sync.service";

describe("SyncModule", () => {
  it("declares the controller and provider", () => {
    expect(Reflect.getMetadata("controllers", SyncModule)).toContain(
      SyncController,
    );
    expect(Reflect.getMetadata("providers", SyncModule)).toContain(SyncService);
  });
});
