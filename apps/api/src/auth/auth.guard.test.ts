import { UnauthorizedException } from "@nestjs/common";

import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";

function makeExecutionContext(user: { id: string } | null, authHeader: string | null) {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        headers: { authorization: authHeader },
        user,
      }),
    }),
  } as unknown as never;
}

describe("AuthGuard", () => {
  it("validates a Bearer session token and sets request.user", async () => {
    const authService = {
      validateSession: jest.fn().mockResolvedValue({ id: "u1", googleSub: "g1" }),
    };
    const guard = new AuthGuard(authService as unknown as AuthService);
    const context = makeExecutionContext(null, "Bearer valid-token");

    const result = await guard.canActivate(context as never);

    expect(result).toBe(true);
    expect(authService.validateSession).toHaveBeenCalledWith("valid-token");
  });

  it("throws when no Authorization header", async () => {
    const authService = { validateSession: jest.fn() };
    const guard = new AuthGuard(authService as unknown as AuthService);
    const context = makeExecutionContext(null, null);

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(authService.validateSession).not.toHaveBeenCalled();
  });

  it("throws when header is not Bearer", async () => {
    const authService = { validateSession: jest.fn() };
    const guard = new AuthGuard(authService as unknown as AuthService);
    const context = makeExecutionContext(null, "Basic abc123");

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(authService.validateSession).not.toHaveBeenCalled();
  });

  it("throws when session token is invalid", async () => {
    const authService = {
      validateSession: jest.fn().mockRejectedValue(new UnauthorizedException("bad")),
    };
    const guard = new AuthGuard(authService as unknown as AuthService);
    const context = makeExecutionContext(null, "Bearer bad-token");

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
