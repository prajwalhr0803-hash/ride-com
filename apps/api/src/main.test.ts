import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";
import { bootstrap } from "./main";

jest.mock("@nestjs/core", () => ({
  NestFactory: { create: jest.fn() },
}));

describe("bootstrap", () => {
  it("creates the app and listens on PORT", async () => {
    const listen = jest.fn().mockResolvedValue(undefined);
    (NestFactory.create as jest.Mock).mockResolvedValue({ listen });
    process.env.PORT = "4321";

    await bootstrap();

    expect(NestFactory.create).toHaveBeenCalledWith(AppModule);
    expect(listen).toHaveBeenCalledWith(4321);
  });
});
