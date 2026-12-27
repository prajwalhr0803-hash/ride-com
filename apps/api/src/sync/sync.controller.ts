import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import type { SyncRideInput, SyncRideOutput } from "../interfaces/sync-inputs";
import { SyncService } from "./sync.service";
import { AuthGuard } from "../auth/auth.guard";

/** Sync endpoint: POST /rides/{id}/sync — receive batched offline location points. */
@Controller("rides")
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post(":id/sync")
  @UseGuards(AuthGuard)
  async syncRidePoints(
    @Param("id", ParseUUIDPipe) rideId: string,
    @Req() request: { user: { id: string } },
    @Body() input: SyncRideInput,
  ): Promise<SyncRideOutput> {
    return this.syncService.syncRidePoints(rideId, request.user.id, input);
  }
}
