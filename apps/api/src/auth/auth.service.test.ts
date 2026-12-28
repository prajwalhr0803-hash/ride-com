import { UnauthorizedException } from "@nestjs/common";
import { OAuth2Client } from "google-auth-library";
import { createHash } from "node:crypto";

import type { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "./auth.service";

function makeClient() {
  return { verifyIdToken: jest.fn() };
}

function ticket(payload: { sub?: string; name?: string }) {
  return { getPayload: jest.fn().mockReturnValue(payload) };
}

function makePrisma() {
  return {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    session: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  };
}

type MockClient = { verifyIdToken: jest.Mock };

function makeService(
  prisma: ReturnType<typeof makePrisma>,
  client: MockClient = makeClient(),
) {
  return new AuthService(
    prisma as unknown as PrismaService,
    client as unknown as OAuth2Client,
  );
}

beforeEach(() => {
  process.env.GOOGLE_CLIENT_ID = "test-client-id";
  delete process.env.GOOGLE_ANDROID_CLIENT_ID;
  delete process.env.GOOGLE_IOS_CLIENT_ID;
  jest.clearAllMocks();
});

afterEach(() => {
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.GOOGLE_ANDROID_CLIENT_ID;
  delete process.env.GOOGLE_IOS_CLIENT_ID;
});

describe("AuthService.loginGoogle", () => {
  it("can start with only the Android client configured", () => {
    delete process.env.GOOGLE_CLIENT_ID;
    process.env.GOOGLE_ANDROID_CLIENT_ID = "android-client-id";

    expect(() => new AuthService(makePrisma() as unknown as PrismaService))
      .not.toThrow();
  });

  it("verifies the ID token, finds the existing user and issues a session token", async () => {
    const prisma = makePrisma();
    const client = makeClient();
    const service = makeService(prisma, client);
    client.verifyIdToken.mockResolvedValue(
      ticket({ sub: "g1", name: "Rider One" }),
    );
    prisma.user.findUnique.mockResolvedValue({
      id: "u1",
      googleSub: "g1",
      name: "Rider One",
    });

    const result = await service.loginGoogle("id-token-1");

    expect(client.verifyIdToken).toHaveBeenCalledWith({
      idToken: "id-token-1",
      audience: ["test-client-id"],
    });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { googleSub: "g1" },
    });
    expect(result.accessToken).toHaveLength(43); // base64url of 32 bytes
    expect(result.user).toEqual({ id: "u1", googleSub: "g1", name: "Rider One" });
    expect(prisma.user.create).not.toHaveBeenCalled();
    expect(prisma.session.create).toHaveBeenCalledWith({
      data: {
        userId: "u1",
        tokenHash: expect.any(String),
        expiresAt: expect.any(Date),
      },
    });
  });

  it("accepts tokens issued to configured native client IDs", async () => {
    process.env.GOOGLE_ANDROID_CLIENT_ID = "android-client-id";
    process.env.GOOGLE_IOS_CLIENT_ID = "ios-client-id";
    const client = makeClient();
    const prisma = makePrisma();
    const service = makeService(prisma, client);
    prisma.user.findUnique.mockResolvedValue({
      id: "u1",
      googleSub: "g1",
      name: "Rider One",
    });
    client.verifyIdToken.mockResolvedValue(ticket({ sub: "g1" }));

    await service.loginGoogle("native-id-token");

    expect(client.verifyIdToken).toHaveBeenCalledWith({
      idToken: "native-id-token",
      audience: ["test-client-id", "android-client-id", "ios-client-id"],
    });
  });

  it("creates the user when googleSub is not yet registered", async () => {
    const prisma = makePrisma();
    const client = makeClient();
    const service = makeService(prisma, client);
    client.verifyIdToken.mockResolvedValue(
      ticket({ sub: "g2", name: "New Rider" }),
    );
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: "u2",
      googleSub: "g2",
      name: "New Rider",
    });

    const result = await service.loginGoogle("id-token-2");

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: { googleSub: "g2", name: "New Rider" },
    });
    expect(result.user).toEqual({ id: "u2", googleSub: "g2", name: "New Rider" });
    expect(prisma.session.create).toHaveBeenCalledWith({
      data: {
        userId: "u2",
        tokenHash: expect.any(String),
        expiresAt: expect.any(Date),
      },
    });
  });

  it("rejects an invalid Google ID token", async () => {
    const prisma = makePrisma();
    const client = makeClient();
    const service = makeService(prisma, client);
    client.verifyIdToken.mockRejectedValue(
      new Error("token verification failed"),
    );

    await expect(service.loginGoogle("bad-token")).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("rejects a token without a subject", async () => {
    const prisma = makePrisma();
    const client = makeClient();
    const service = makeService(prisma, client);
    client.verifyIdToken.mockResolvedValue(ticket({}));

    await expect(service.loginGoogle("id-token-3")).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });
});

describe("AuthService.validateSession", () => {
  it("returns the user for a valid unexpired session token", async () => {
    const prisma = makePrisma();
    const client = makeClient();
    const service = makeService(prisma, client);
    const token = "valid-token-1";
    const tokenHash = createHash("sha256").update(token).digest("hex");
    prisma.session.findUnique.mockResolvedValue({
      id: "s1",
      userId: "u1",
      tokenHash,
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: "u1", googleSub: "g1", name: "Rider One" },
    });

    const user = await service.validateSession(token);

    expect(prisma.session.findUnique).toHaveBeenCalledWith({
      where: { tokenHash },
      include: { user: true },
    });
    expect(user).toEqual({ id: "u1", googleSub: "g1", name: "Rider One" });
  });

  it("rejects an unknown session token", async () => {
    const prisma = makePrisma();
    const client = makeClient();
    const service = makeService(prisma, client);
    prisma.session.findUnique.mockResolvedValue(null);

    await expect(service.validateSession("unknown-token")).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("rejects an expired session token", async () => {
    const prisma = makePrisma();
    const client = makeClient();
    const service = makeService(prisma, client);
    const token = "expired-token-1";
    const tokenHash = createHash("sha256").update(token).digest("hex");
    prisma.session.findUnique.mockResolvedValue({
      id: "s2",
      userId: "u1",
      tokenHash,
      expiresAt: new Date(Date.now() - 60_000),
      user: { id: "u1", googleSub: "g1", name: "Rider One" },
    });

    await expect(service.validateSession(token)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
