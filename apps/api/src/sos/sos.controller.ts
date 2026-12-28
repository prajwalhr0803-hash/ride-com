import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import type { SosInput, SosOutput } from "../interfaces/sos-inputs";
import { SosService } from "./sos.service";
import { AuthGuard } from "../auth/auth.guard";

/** SOS endpoint: POST /rides/{id}/sos. */
@Controller("rides")
export class SosController {
  constructor(private readonly sosService: SosService) {}

  /** Trigger an SOS event for the authenticated rider. Broadcasts to
   *  all ride members via WebSocket. */
  @Post(":id/sos")
  @UseGuards(AuthGuard)
  triggerSos(
    @Req() request: { user: { id: string } },
    @Param("id", ParseUUIDPipe) rideId: string,
    @Body() input: SosInput,
  ): Promise<SosOutput> {
    return this.sosService.triggerSos(rideId, request.user.id, input);
  }
}
