import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { LiveTrackingModule } from "../live-tracking/live-tracking.module";
import { StopsController } from "./stops.controller";
import { StopsService } from "./stops.service";

/** Stops wiring: GET/POST /rides/{id}/stops with session-auth guard
 *  and WebSocket broadcast to ride members. */
@Module({
  imports: [PrismaModule, LiveTrackingModule],
  controllers: [StopsController],
  providers: [StopsService],
})
export class StopsModule {}
