import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { AuthModule } from "../auth/auth.module";
import { SyncController } from "./sync.controller";
import { SyncService } from "./sync.service";

/** Sync wiring: POST /rides/{id}/sync with session-auth guard. */
@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [SyncController],
  providers: [SyncService],
})
export class SyncModule {}
