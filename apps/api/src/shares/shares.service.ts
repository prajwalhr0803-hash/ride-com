import { createHash, randomBytes } from "node:crypto";

import {
  GoneException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import type { CreateShareInput } from "../interfaces/share-inputs";
import { PrismaService } from "../prisma/prisma.service";

/** Default spectator link lifetime: 4 hours. */
export const DEFAULT_SHARE_TTL_SECONDS = 4 * 60 * 60;

/** SHA-256 hex digest of a raw share token. Only the hash is stored. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Latest recorded position row returned by the raw PostGIS query. */
interface LatestPositionRow {
  lat: number;
  lng: number;
  recordedAt: Date;
}

/** Spectator view of one shared rider. */
export interface WatchView {
  rideId: string;
  rideStatus: string;
  member: { id: string; name: string };
  position: { lat: number; lng: number; recordedAt: Date } | null;
  sosActive: boolean;
}

/** Creates, resolves and revokes expiring spectator share links. */
@Injectable()
export class SharesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Mint a share link for one rider. Returns the raw token once; only its hash is stored. */
  async createShare(rideId: string, input: CreateShareInput) {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new NotFoundException(`Ride ${rideId} not found`);
    const token = randomBytes(32).toString("base64url");
    const ttlSeconds = input.ttlSeconds ?? DEFAULT_SHARE_TTL_SECONDS;
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    const link = await this.prisma.shareLink.create({
      data: {
        rideId,
        userId: input.userId,
        tokenHash: hashToken(token),
        expiresAt,
      },
    });
    return { id: link.id, token, expiresAt: link.expiresAt };
  }

  /** Resolve a raw token to the spectator view. Server checks expiry on every call. */
  async getWatch(token: string): Promise<WatchView> {
    const link = await this.prisma.shareLink.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { ride: true, user: true },
    });
    if (!link || link.revokedAt) {
      throw new NotFoundException("Share link not found");
    }
    if (link.expiresAt.getTime() < Date.now()) {
      throw new GoneException("Share link expired");
    }
    const rows = await this.prisma.$queryRaw<LatestPositionRow[]>`
      SELECT ST_Y(position)::float AS lat,
             ST_X(position)::float AS lng,
             recorded_at AS "recordedAt"
      FROM location_points
      WHERE ride_id = ${link.rideId}::uuid AND user_id = ${link.userId}::uuid
      ORDER BY recorded_at DESC
      LIMIT 1`;
    const sos = await this.prisma.rideEvent.findFirst({
      where: { rideId: link.rideId, type: "sos" },
      orderBy: { createdAt: "desc" },
    });
    const latest = rows[0] ?? null;
    return {
      rideId: link.rideId,
      rideStatus: link.ride.status,
      member: { id: link.user.id, name: link.user.name },
      position: latest
        ? { lat: latest.lat, lng: latest.lng, recordedAt: latest.recordedAt }
        : null,
      sosActive: Boolean(sos),
    };
  }

  /** Revoke a share link so its token stops resolving. */
  async revokeShare(id: string) {
    const link = await this.prisma.shareLink.findUnique({ where: { id } });
    if (!link) throw new NotFoundException(`Share link ${id} not found`);
    return this.prisma.shareLink.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }
}
