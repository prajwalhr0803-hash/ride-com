import { createHash, randomBytes } from "node:crypto";

import { OAuth2Client } from "google-auth-library";
import { Injectable, Optional, UnauthorizedException } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import type { GoogleLoginOutput } from "../interfaces/auth-inputs";

/** How long a login session token is valid. The client re-auths on expiry. */
export const SESSION_TTL_SECONDS = 24 * 60 * 60;

/** Session tokens are single-issue opaque strings; only the hash is stored. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Verifies a Google ID token and issues a session token for the user. */
@Injectable()
export class AuthService {
  private readonly client: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    @Optional()
    client?: OAuth2Client,
  ) {
    if (client) {
      this.client = client;
      return;
    }
    const clientId = [
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_ANDROID_CLIENT_ID,
      process.env.GOOGLE_IOS_CLIENT_ID,
    ].find((value) => Boolean(value));
    if (!clientId) {
      throw new Error("No Google OAuth client ID is configured");
    }
    this.client = new OAuth2Client(clientId);
  }

  /**
   * Verify a Google ID token, find or create the user, and issue a session token.
   * The token hash is stored with an expiry so the client can be re-authenticated.
   */
  async loginGoogle(idToken: string): Promise<GoogleLoginOutput> {
    const audiences = [
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_ANDROID_CLIENT_ID,
      process.env.GOOGLE_IOS_CLIENT_ID,
    ].filter((clientId): clientId is string => Boolean(clientId));
    let ticket;
    try {
      ticket = await this.client.verifyIdToken({
        idToken,
        audience: audiences,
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
    await this.prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(accessToken),
        expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000),
      },
    });
    return {
      accessToken,
      user: { id: user.id, googleSub: user.googleSub, name: user.name },
    };
  }

  /** Validate a session token and return the owning user, or throw if invalid/expired. */
  async validateSession(accessToken: string) {
    const tokenHash = hashToken(accessToken);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    if (!session) {
      throw new UnauthorizedException("Invalid session token");
    }
    if (session.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException("Session token expired");
    }
    return session.user;
  }
}
