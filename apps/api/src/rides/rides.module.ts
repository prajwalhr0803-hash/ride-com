import { Module } from "@nestjs/common";

import { RidesController } from "./rides.controller";
import { RidesService } from "./rides.service";

/** Ride endpoints and service. PrismaService is global (PrismaModule). */
@Module({
  controllers: [RidesController],
  providers: [RidesService],
})
export class RidesModule {}
