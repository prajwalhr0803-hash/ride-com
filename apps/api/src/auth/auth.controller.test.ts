import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";

describe("AuthController", () => {
  it("delegates login to AuthService and returns its output", async () => {
    const expected = {
      accessToken: "tok-1",
      user: { id: "u1", googleSub: "g1", name: "Rider One" },
    };
    const service = {
      loginGoogle: jest.fn().mockResolvedValue(expected),
    };
    const controller = new AuthController(
      service as unknown as AuthService,
    );

    const result = await controller.loginGoogle({ idToken: "id-token-1" });

    expect(result).toBe(expected);
    expect(service.loginGoogle).toHaveBeenCalledWith("id-token-1");
  });
});
