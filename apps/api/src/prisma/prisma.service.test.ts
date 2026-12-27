process.env.DATABASE_URL ??=
  "postgresql://ridecom:ridecom@localhost:5432/ridecom";

import { PrismaService } from "./prisma.service";

describe("PrismaService", () => {
  it("connects on init and disconnects on destroy", async () => {
    const service = new PrismaService();
    const connect = jest.fn().mockResolvedValue(undefined);
    const disconnect = jest.fn().mockResolvedValue(undefined);
    service.$connect = connect;
    service.$disconnect = disconnect;

    await service.onModuleInit();
    await service.onModuleDestroy();

    expect(connect).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
