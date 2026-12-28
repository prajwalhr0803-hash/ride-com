import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { LiveTrackingModule } from "../live-tracking/live-tracking.module";
import { SosController } from "./sos.controller";
import { SosService } from "./sos.service";

/** SOS wiring: POST /rides/{id}/sos with session-auth guard
 *  and WebSocket broadcast to ride members. */
@Module({
  imports: [PrismaModule, LiveTrackingModule],
  controllers: [SosController],
  providers: [SosService],
})
export class SosModule {}
