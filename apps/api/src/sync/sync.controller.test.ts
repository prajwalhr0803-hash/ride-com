import { SyncController } from "./sync.controller";
import { SyncService } from "./sync.service";
import type { SyncRideOutput } from "../interfaces/sync-inputs";

describe("SyncController", () => {
  it("delegates sync to SyncService with the authenticated user id", async () => {
    const expected: SyncRideOutput = { stored: 2, skipped: 0 };
    const service = {
      syncRidePoints: jest.fn().mockResolvedValue(expected),
    };
    const controller = new SyncController(
      service as unknown as SyncService,
    );

    const req = { user: { id: "user-1" } };

    const result = await controller.syncRidePoints("ride-1", req as never, {
      points: [],
    });

    expect(result).toBe(expected);
    expect(service.syncRidePoints).toHaveBeenCalledWith(
      "ride-1",
      "user-1",
      { points: [] },
    );
  });
});
