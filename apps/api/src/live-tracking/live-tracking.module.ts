import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module";
import { LiveTrackingGateway } from "./live-tracking.gateway";

/** Live tracking wiring: WebSocket gateway for real-time position push. */
@Module({
  imports: [AuthModule],
  providers: [LiveTrackingGateway],
  exports: [LiveTrackingGateway],
})
export class LiveTrackingModule {}
