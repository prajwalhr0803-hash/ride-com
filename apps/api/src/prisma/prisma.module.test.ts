import "reflect-metadata";

import { PrismaModule } from "./prisma.module";
import { PrismaService } from "./prisma.service";

describe("PrismaModule", () => {
  it("provides and exports PrismaService", () => {
    expect(Reflect.getMetadata("providers", PrismaModule)).toContain(
      PrismaService,
    );
    expect(Reflect.getMetadata("exports", PrismaModule)).toContain(
      PrismaService,
    );
  });
});
