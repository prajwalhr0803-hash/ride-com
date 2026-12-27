import { RidesController } from "./rides.controller";
import { RidesService } from "./rides.service";

describe("RidesController", () => {
  it("delegates create, join and get to RidesService", async () => {
    const service = {
      createRide: jest.fn().mockResolvedValue("created"),
      joinRide: jest.fn().mockResolvedValue("joined"),
      getRide: jest.fn().mockResolvedValue("ride"),
    };
    const controller = new RidesController(
      service as unknown as RidesService,
    );

    await expect(
      controller.createRide({ creatorId: "u1", joinCode: "ABC123" }),
    ).resolves.toBe("created");
    await expect(
      controller.joinRide("ride-1", { userId: "u2" }),
    ).resolves.toBe("joined");
    await expect(controller.getRide("ride-1")).resolves.toBe("ride");
    expect(service.createRide).toHaveBeenCalledWith({
      creatorId: "u1",
      joinCode: "ABC123",
    });
    expect(service.joinRide).toHaveBeenCalledWith("ride-1", { userId: "u2" });
    expect(service.getRide).toHaveBeenCalledWith("ride-1");
  });
});
