import { SharesController } from "./shares.controller";
import { SharesService } from "./shares.service";

describe("SharesController", () => {
  it("delegates create, revoke and watch to SharesService with the authenticated user", async () => {
    const service = {
      createShare: jest.fn().mockResolvedValue("created"),
      revokeShare: jest.fn().mockResolvedValue("revoked"),
      getWatch: jest.fn().mockResolvedValue("view"),
    };
    const controller = new SharesController(
      service as unknown as SharesService,
    );
    const req = { user: { id: "u1" } };

    await expect(
      controller.createShare(req, "ride-1", { userId: "u1" }),
    ).resolves.toBe("created");
    await expect(controller.revokeShare("link-1")).resolves.toBe("revoked");
    await expect(controller.getWatch("tok")).resolves.toBe("view");
    expect(service.createShare).toHaveBeenCalledWith("ride-1", {
      userId: "u1",
    });
    expect(service.revokeShare).toHaveBeenCalledWith("link-1");
    expect(service.getWatch).toHaveBeenCalledWith("tok");
  });
});
