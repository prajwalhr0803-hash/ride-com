import { UnauthorizedException } from "@nestjs/common";
import { OAuth2Client } from "google-auth-library";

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
  jest.clearAllMocks();
});

afterEach(() => {
  delete process.env.GOOGLE_CLIENT_ID;
});

describe("AuthService.loginGoogle", () => {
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
      audience: "test-client-id",
    });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { googleSub: "g1" },
    });
    expect(result.accessToken).toHaveLength(43); // base64url of 32 bytes
    expect(result.user).toEqual({ id: "u1", googleSub: "g1", name: "Rider One" });
    expect(prisma.user.create).not.toHaveBeenCalled();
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
