import { beforeEach, describe, expect, it, vi } from "vitest";

const { createRootMock } = vi.hoisted(() => ({ createRootMock: vi.fn() }));

vi.mock("react-dom/client", () => ({
  createRoot: createRootMock.mockReturnValue({ render: vi.fn() }),
}));

beforeEach(() => {
  createRootMock.mockClear();
  document.body.innerHTML = '<div id="root"></div>';
});

describe("main", () => {
  it("renders App into #root", async () => {
    // Re-import executes the module against the jsdom #root element.
    await import("./main");
    expect(createRootMock).toHaveBeenCalled();
    expect(
      (createRootMock.mock.calls[0]?.[0] as HTMLElement).id,
    ).toBe("root");
  });
});
