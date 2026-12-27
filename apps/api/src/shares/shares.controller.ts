import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from "@nestjs/common";

import type { CreateShareInput } from "../interfaces/share-inputs";
import { SharesService } from "./shares.service";

/** Spectator endpoints: POST /rides/:id/shares, DELETE /shares/:id, GET /watch/:token. */
@Controller()
export class SharesController {
  constructor(private readonly sharesService: SharesService) {}

  @Post("rides/:id/shares")
  createShare(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() input: CreateShareInput,
  ) {
    return this.sharesService.createShare(id, input);
  }

  @Delete("shares/:id")
  revokeShare(@Param("id", ParseUUIDPipe) id: string) {
    return this.sharesService.revokeShare(id);
  }

  @Get("watch/:token")
  getWatch(@Param("token") token: string) {
    return this.sharesService.getWatch(token);
  }
}
