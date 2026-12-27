import { Module } from "@nestjs/common";

import { AuthModule } from "./auth/auth.module";
import { HealthModule } from "./health/health.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RidesModule } from "./rides/rides.module";
import { SharesModule } from "./shares/shares.module";
import { SyncModule } from "./sync/sync.module";

/** Root module wiring Prisma, health, rides, shares, auth and sync. */
@Module({
  imports: [
    PrismaModule,
    HealthModule,
    RidesModule,
    SharesModule,
    AuthModule,
    SyncModule,
  ],
})
export class AppModule {}
