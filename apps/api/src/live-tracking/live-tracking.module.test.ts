import "reflect-metadata";

import { LiveTrackingGateway } from "./live-tracking.gateway";
import { LiveTrackingModule } from "./live-tracking.module";

describe("LiveTrackingModule", () => {
  it("declares the gateway provider", () => {
    expect(Reflect.getMetadata("providers", LiveTrackingModule)).toContain(
      LiveTrackingGateway,
    );
  });
});
