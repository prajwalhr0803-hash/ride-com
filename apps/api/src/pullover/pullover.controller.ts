import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import type { PulloverInput, PulloverOutput } from "../interfaces/pullover-inputs";
import { PulloverService } from "./pullover.service";
import { AuthGuard } from "../auth/auth.guard";

/** Pullover endpoint: POST /rides/{id}/pullover. */
@Controller("rides")
export class PulloverController {
  constructor(private readonly pulloverService: PulloverService) {}

  /** Trigger a pullover event for the authenticated rider. Broadcasts to
   *  all ride members via WebSocket. */
  @Post(":id/pullover")
  @UseGuards(AuthGuard)
  triggerPullover(
    @Req() request: { user: { id: string } },
    @Param("id", ParseUUIDPipe) rideId: string,
    @Body() input: PulloverInput,
  ): Promise<PulloverOutput> {
    return this.pulloverService.triggerPullover(rideId, request.user.id, input);
  }
}
