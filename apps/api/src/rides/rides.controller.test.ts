import { RidesController } from "./rides.controller";
import { RidesService } from "./rides.service";

describe("RidesController", () => {
  it("delegates create, join and get to RidesService with the authenticated user", async () => {
    const service = {
      createRide: jest.fn().mockResolvedValue("created"),
      joinRide: jest.fn().mockResolvedValue("joined"),
      getRide: jest.fn().mockResolvedValue("ride"),
      joinByCode: jest.fn().mockResolvedValue("joined-by-code"),
    };
    const controller = new RidesController(
      service as unknown as RidesService,
    );
    const req = { user: { id: "u1" } };

    await expect(
      controller.createRide(req, { creatorId: "u1", joinCode: "ABC123" }),
    ).resolves.toBe("created");
    await expect(
      controller.joinRide(req, "ride-1", { userId: "u2" }),
    ).resolves.toBe("joined");
    await expect(controller.getRide("ride-1")).resolves.toBe("ride");
    await expect(controller.joinByCode(req, { joinCode: "ABC123" })).resolves.toBe("joined-by-code");
    expect(service.createRide).toHaveBeenCalledWith({
      creatorId: "u1",
      joinCode: "ABC123",
    });
    expect(service.joinRide).toHaveBeenCalledWith("ride-1", {
      userId: "u1",
    });
    expect(service.getRide).toHaveBeenCalledWith("ride-1");
    expect(service.joinByCode).toHaveBeenCalledWith("ABC123", "u1");
  });
});
