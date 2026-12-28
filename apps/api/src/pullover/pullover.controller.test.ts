import { PulloverController } from "./pullover.controller";
import { PulloverService } from "./pullover.service";
import type { PulloverOutput } from "../interfaces/pullover-inputs";

describe("PulloverController", () => {
  it("delegates pullover to PulloverService with the authenticated user", async () => {
    const expected: PulloverOutput = {
      eventId: "event-1",
      triggeredAt: 1_700_000_000_000,
    };
    const service = {
      triggerPullover: jest.fn().mockResolvedValue(expected),
    };
    const controller = new PulloverController(
      service as unknown as PulloverService,
    );
    const req = { user: { id: "user-1" } };

    const result = await controller.triggerPullover(req, "ride-1", {
      lat: 12.9716,
      lng: 77.5946,
    });

    expect(result).toBe(expected);
    expect(service.triggerPullover).toHaveBeenCalledWith(
      "ride-1",
      "user-1",
      { lat: 12.9716, lng: 77.5946 },
    );
  });
});
