import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import type { CreateShareInput } from "../interfaces/share-inputs";
import { SharesService } from "./shares.service";
import { AuthGuard } from "../auth/auth.guard";

/** Spectator endpoints: POST /rides/:id/shares, DELETE /shares/:id, GET /watch/:token. */
@Controller()
export class SharesController {
  constructor(private readonly sharesService: SharesService) {}

  /** Create a share link for the authenticated rider. */
  @Post("rides/:id/shares")
  @UseGuards(AuthGuard)
  createShare(
    @Req() request: { user: { id: string } },
    @Param("id", ParseUUIDPipe) id: string,
    @Body() input: CreateShareInput,
  ) {
    return this.sharesService.createShare(id, { ...input, userId: request.user.id });
  }

  /** Revoke a share link (authenticated). */
  @Delete("shares/:id")
  @UseGuards(AuthGuard)
  revokeShare(@Param("id", ParseUUIDPipe) id: string) {
    return this.sharesService.revokeShare(id);
  }

  /** Resolve a spectator share link (public — anyone with the token can view). */
  @Get("watch/:token")
  getWatch(@Param("token") token: string) {
    return this.sharesService.getWatch(token);
  }
}
