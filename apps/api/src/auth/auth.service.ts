import { randomBytes } from "node:crypto";

import { OAuth2Client } from "google-auth-library";
import { Injectable, UnauthorizedException } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import type { GoogleLoginOutput } from "../interfaces/auth-inputs";

/** Verifies a Google ID token and issues a session token for the user. */
@Injectable()
export class AuthService {
  private readonly client: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    client?: OAuth2Client,
  ) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId && !client) {
      throw new Error("GOOGLE_CLIENT_ID is not configured");
    }
    this.client = client ?? new OAuth2Client(clientId!);
  }

  /**
   * Verify a Google ID token, find or create the user, and issue a session token.
   * Session persistence (token hash + expiry) is a follow-up with its own migration.
   */
  async loginGoogle(idToken: string): Promise<GoogleLoginOutput> {
    let ticket;
    try {
      ticket = await this.client.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    } catch {
      throw new UnauthorizedException("Invalid Google ID token");
    }
    const payload = ticket.getPayload();
    if (!payload?.sub) {
      throw new UnauthorizedException("Google ID token did not contain a subject");
    }
    const googleSub = payload.sub;
    const name = payload.name ?? "";
    let user = await this.prisma.user.findUnique({ where: { googleSub } });
    if (!user) {
      user = await this.prisma.user.create({ data: { googleSub, name } });
    }
    const accessToken = randomBytes(32).toString("base64url");
    return {
      accessToken,
      user: { id: user.id, googleSub: user.googleSub, name: user.name },
    };
  }
}
