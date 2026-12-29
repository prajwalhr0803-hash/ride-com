import { StopsController } from "./stops.controller";
import { StopsService } from "./stops.service";
import type { StopOutput } from "../interfaces/stop-inputs";

describe("StopsController", () => {
  it("delegates list and add to StopsService with the authenticated user", async () => {
    const stop: StopOutput = {
      id: "stop-1",
      rideId: "ride-1",
      placeId: null,
      type: "fuel",
      label: "fuel",
      lat: 12.97,
      lng: 77.59,
      addedBy: "user-1",
      createdAt: 1_700_000_000_000,
    };
    const service = {
      listStops: jest.fn().mockResolvedValue([stop]),
      addStop: jest.fn().mockResolvedValue(stop),
    };
    const controller = new StopsController(
      service as unknown as StopsService,
    );
    const req = { user: { id: "user-1" } };

    await expect(controller.listStops("ride-1")).resolves.toEqual([stop]);
    await expect(
      controller.addStop(req, "ride-1", {
        lat: 12.97,
        lng: 77.59,
        type: "fuel",
      }),
    ).resolves.toBe(stop);

    expect(service.listStops).toHaveBeenCalledWith("ride-1");
    expect(service.addStop).toHaveBeenCalledWith("ride-1", "user-1", {
      lat: 12.97,
      lng: 77.59,
      type: "fuel",
    });
  });
});
