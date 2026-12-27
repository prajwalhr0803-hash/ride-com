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
import { RidesService } from "./rides.service";
import { AuthGuard } from "../auth/auth.guard";

/** Ride endpoints: POST /rides, POST /rides/:id/join, GET /rides/:id. */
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

  /** Add the authenticated member to an existing ride. */
  @Post(":id/join")
  @UseGuards(AuthGuard)
  joinRide(
    @Req() request: { user: { id: string } },
    @Param("id", ParseUUIDPipe) id: string,
    @Body() input: JoinRideInput,
  ) {
    return this.ridesService.joinRide(id, { ...input, userId: request.user.id });
  }

  /** Fetch one ride with its members (public read). */
  @Get(":id")
  getRide(@Param("id", ParseUUIDPipe) id: string) {
    return this.ridesService.getRide(id);
  }
}
