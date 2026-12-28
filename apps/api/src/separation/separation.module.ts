import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { SeparationService } from "./separation.service";

/** Separation alert wiring: 2 km gap detection with hysteresis. */
@Module({
  imports: [PrismaModule],
  providers: [SeparationService],
  exports: [SeparationService],
})
export class SeparationModule {}
