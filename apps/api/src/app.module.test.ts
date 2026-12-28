import "reflect-metadata";

import { AppModule } from "./app.module";
import { AuthModule } from "./auth/auth.module";
import { HealthModule } from "./health/health.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RidesModule } from "./rides/rides.module";
import { SharesModule } from "./shares/shares.module";
import { SyncModule } from "./sync/sync.module";
import { LiveTrackingModule } from "./live-tracking/live-tracking.module";
import { PulloverModule } from "./pullover/pullover.module";
import { SeparationModule } from "./separation/separation.module";
import { StopsModule } from "./stops/stops.module";
import { SosModule } from "./sos/sos.module";

describe("AppModule", () => {
  it("imports Prisma, Health, Rides, Shares, Auth, Sync, LiveTracking, Separation, Pullover and Stops modules", () => {
    const imports = Reflect.getMetadata("imports", AppModule) as unknown[];
    expect(imports).toContain(PrismaModule);
    expect(imports).toContain(HealthModule);
    expect(imports).toContain(RidesModule);
    expect(imports).toContain(SharesModule);
    expect(imports).toContain(AuthModule);
    expect(imports).toContain(SyncModule);
    expect(imports).toContain(LiveTrackingModule);
    expect(imports).toContain(SeparationModule);
    expect(imports).toContain(PulloverModule);
    expect(imports).toContain(StopsModule);
    expect(imports).toContain(SosModule);
  });
});
