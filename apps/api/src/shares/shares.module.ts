import { Module } from "@nestjs/common";

import { SharesController } from "./shares.controller";
import { SharesService } from "./shares.service";

/** Spectator share-link endpoints and service. PrismaService is global. */
@Module({
  controllers: [SharesController],
  providers: [SharesService],
})
export class SharesModule {}
