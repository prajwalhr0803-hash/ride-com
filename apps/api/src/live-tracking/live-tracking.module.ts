import { Global, Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module";
import { LiveTrackingGateway } from "./live-tracking.gateway";

/** Live tracking wiring: WebSocket gateway for real-time position push.
 *  Global so Sos/Pullover/Stops modules share the ONE gateway instance
 *  that Nest injects the Socket.IO server into — without @Global each
 *  feature module gets its own instance whose `server` stays undefined
 *  and broadcasts throw "Cannot read properties of undefined (reading
 *  'to')", failing SOS/pullover requests after the event persists. */
@Global()
@Module({
  imports: [AuthModule],
  providers: [LiveTrackingGateway],
  exports: [LiveTrackingGateway],
})
export class LiveTrackingModule {}
