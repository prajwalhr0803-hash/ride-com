import { Module } from "@nestjs/common";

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

/** Root module wiring Prisma, health, rides, shares, auth, sync, live tracking, separation, pullover and stops. */
@Module({
  imports: [
    PrismaModule,
    HealthModule,
    RidesModule,
    SharesModule,
    AuthModule,
    SyncModule,
    LiveTrackingModule,
    SeparationModule,
    PulloverModule,
    StopsModule,
    SosModule,
  ],
})
export class AppModule {}
