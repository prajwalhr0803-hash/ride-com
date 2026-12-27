import { LiveTrackingGateway } from "./live-tracking.gateway";
import { AuthService } from "../auth/auth.service";

/** Minimal socket mock typed to what the gateway touches. */
interface MockSocket {
  handshake: { auth: { token?: string } };
  user?: { id: string };
  join: (room: string) => void;
  disconnect: () => void;
}

function makeSocket(opts: { token?: string; user?: { id: string } } = {}): MockSocket {
  return {
    handshake: { auth: opts.token ? { token: opts.token } : {} },
    user: opts.user,
    join: jest.fn(),
    disconnect: jest.fn(),
  };
}

/** Mock server that captures emitted events. */
function makeServer(): {
  to: (room: string) => { emit: (event: string, data: unknown) => void };
  emitted: unknown[];
} {
  const emitted: unknown[] = [];
  return {
    to: () => ({
      emit: (_event: string, data: unknown) => {
        emitted.push(data);
      },
    }),
    emitted,
  };
}

describe("LiveTrackingGateway", () => {
  it("rejects connections without a token", async () => {
    const authService = { validateSession: jest.fn() };
    const gateway = new LiveTrackingGateway(authService as unknown as AuthService);
    const socket = makeSocket();

    await gateway.handleConnection(socket as never);

    expect(authService.validateSession).not.toHaveBeenCalled();
    expect(socket.disconnect).toHaveBeenCalled();
  });

  it("rejects connections with an invalid token", async () => {
    const authService = {
      validateSession: jest.fn().mockRejectedValue(new Error("bad")),
    };
    const gateway = new LiveTrackingGateway(authService as unknown as AuthService);
    const socket = makeSocket({ token: "bad" });

    await gateway.handleConnection(socket as never);

    expect(socket.disconnect).toHaveBeenCalled();
  });

  it("authenticates connections with a valid token", async () => {
    const authService = {
      validateSession: jest.fn().mockResolvedValue({ id: "u1" }),
    };
    const gateway = new LiveTrackingGateway(authService as unknown as AuthService);
    const socket = makeSocket({ token: "good" });

    await gateway.handleConnection(socket as never);

    expect(socket.user).toEqual({ id: "u1" });
  });

  it("joins a ride room", () => {
    const authService = { validateSession: jest.fn() };
    const gateway = new LiveTrackingGateway(authService as unknown as AuthService);
    const socket = makeSocket({ user: { id: "u1" } });

    gateway.handleJoinRide(socket as never, "ride-1");

    expect(socket.join).toHaveBeenCalledWith("ride-1");
  });

  it("broadcasts position to ride room", () => {
    const authService = { validateSession: jest.fn() };
    const gateway = new LiveTrackingGateway(authService as unknown as AuthService);
    const socket = makeSocket({ user: { id: "u1" } });
    const server = makeServer();
    gateway.server = server as never;

    gateway.handlePosition(socket as never, {
      rideId: "ride-1",
      lat: 12.9716,
      lng: 77.5946,
    });

    expect(server.emitted).toHaveLength(1);
    expect(server.emitted[0]).toMatchObject({
      userId: "u1",
      rideId: "ride-1",
      lat: 12.9716,
      lng: 77.5946,
      recordedAt: expect.any(Number),
    });
  });

  it("disconnects position broadcast when user is unauthenticated", () => {
    const authService = { validateSession: jest.fn() };
    const gateway = new LiveTrackingGateway(authService as unknown as AuthService);
    const socket = makeSocket();
    const server = makeServer();
    gateway.server = server as never;

    gateway.handlePosition(socket as never, { rideId: "ride-1", lat: 0, lng: 0 });

    expect(socket.disconnect).toHaveBeenCalled();
  });
});
