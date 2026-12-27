import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from "@nestjs/common";

import type { CreateRideInput, JoinRideInput } from "../interfaces/ride-inputs";
import { RidesService } from "./rides.service";

/** Ride endpoints: POST /rides, POST /rides/:id/join, GET /rides/:id. */
@Controller("rides")
export class RidesController {
  constructor(private readonly ridesService: RidesService) {}

  @Post()
  createRide(@Body() input: CreateRideInput) {
    return this.ridesService.createRide(input);
  }

  @Post(":id/join")
  joinRide(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() input: JoinRideInput,
  ) {
    return this.ridesService.joinRide(id, input);
  }

  @Get(":id")
  getRide(@Param("id", ParseUUIDPipe) id: string) {
    return this.ridesService.getRide(id);
  }
}
