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

import type {
  CreateStopInput,
  StopOutput,
} from "../interfaces/stop-inputs";
import { StopsService } from "./stops.service";
import { AuthGuard } from "../auth/auth.guard";

/** Stop endpoints: GET /rides/{id}/stops, POST /rides/{id}/stops. */
@Controller("rides")
export class StopsController {
  constructor(private readonly stopsService: StopsService) {}

  /** List stops for a ride (authenticated). */
  @Get(":id/stops")
  @UseGuards(AuthGuard)
  listStops(
    @Param("id", ParseUUIDPipe) rideId: string,
  ): Promise<StopOutput[]> {
    return this.stopsService.listStops(rideId);
  }

  /** Add a stop suggested by the authenticated rider. Broadcasts
   *  `stop_added` to all ride members via WebSocket. */
  @Post(":id/stops")
  @UseGuards(AuthGuard)
  addStop(
    @Req() request: { user: { id: string } },
    @Param("id", ParseUUIDPipe) rideId: string,
    @Body() input: CreateStopInput,
  ): Promise<StopOutput> {
    return this.stopsService.addStop(rideId, request.user.id, input);
  }
}
