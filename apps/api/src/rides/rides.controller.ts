import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import type { CreateRideInput, JoinRideInput } from "../interfaces/ride-inputs";
import type { JoinByCodeInput } from "../interfaces/join-by-code-inputs";
import { RidesService } from "./rides.service";
import { AuthGuard } from "../auth/auth.guard";

/** Ride endpoints: POST /rides, POST /rides/:id/join, GET /rides/:id, POST /rides/join-by-code. */
@Controller("rides")
export class RidesController {
  constructor(private readonly ridesService: RidesService) {}

  /** Create a ride and enrol the authenticated creator as lead. */
  @Post()
  @UseGuards(AuthGuard)
  createRide(
    @Req() request: { user: { id: string } },
    @Body() input: CreateRideInput,
  ) {
    return this.ridesService.createRide({
      ...input,
      creatorId: request.user.id,
    });
  }

  /** Add the authenticated member to an existing ride by UUID. */
  @Post(":id/join")
  @UseGuards(AuthGuard)
  joinRide(
    @Req() request: { user: { id: string } },
    @Param("id", ParseUUIDPipe) id: string,
    @Body() input: JoinRideInput,
  ) {
    return this.ridesService.joinRide(id, { ...input, userId: request.user.id });
  }

  /** Join a ride by its invite code name instead of UUID. */
  @Post("join-by-code")
  @UseGuards(AuthGuard)
  joinByCode(
    @Req() request: { user: { id: string } },
    @Body() input: JoinByCodeInput,
  ) {
    return this.ridesService.joinByCode(input.joinCode, request.user.id);
  }

  /** Fetch one ride with its members (public read). */
  @Get(":id")
  getRide(@Param("id", ParseUUIDPipe) id: string) {
    return this.ridesService.getRide(id);
  }
}
