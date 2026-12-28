import { SosController } from "./sos.controller";
import { SosService } from "./sos.service";
import type { SosOutput } from "../interfaces/sos-inputs";

describe("SosController", () => {
  it("delegates sos to SosService with the authenticated user", async () => {
    const expected: SosOutput = {
      eventId: "event-1",
      triggeredAt: 1_700_000_000_000,
    };
    const service = {
      triggerSos: jest.fn().mockResolvedValue(expected),
    };
    const controller = new SosController(
      service as unknown as SosService,
    );
    const req = { user: { id: "user-1" } };

    const result = await controller.triggerSos(req, "ride-1", {
      lat: 12.9716,
      lng: 77.5946,
    });

    expect(result).toBe(expected);
    expect(service.triggerSos).toHaveBeenCalledWith(
      "ride-1",
      "user-1",
      { lat: 12.9716, lng: 77.5946 },
    );
  });
});
