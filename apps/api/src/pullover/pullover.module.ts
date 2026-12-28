import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { LiveTrackingModule } from "../live-tracking/live-tracking.module";
import { PulloverController } from "./pullover.controller";
import { PulloverService } from "./pullover.service";

/** Pullover wiring: POST /rides/{id}/pullover with session-auth guard
 *  and WebSocket broadcast to ride members. */
@Module({
  imports: [PrismaModule, LiveTrackingModule],
  controllers: [PulloverController],
  providers: [PulloverService],
})
export class PulloverModule {}
