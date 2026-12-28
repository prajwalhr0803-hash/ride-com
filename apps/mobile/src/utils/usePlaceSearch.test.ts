import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { searchPlacesMock } = vi.hoisted(() => ({ searchPlacesMock: vi.fn() }));
vi.mock("./mapboxSearch", () => ({ searchPlaces: searchPlacesMock }));

beforeEach(() => {
  searchPlacesMock.mockReset().mockResolvedValue([]);
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

import { usePlaceSearch } from "./usePlaceSearch";

describe("usePlaceSearch", () => {
  it("waits for typing to settle before looking up places", async () => {
    searchPlacesMock.mockResolvedValueOnce([
      { label: "Cafe Central", coordinate: [77.6, 12.9] },
    ]);
    const { result, rerender } = renderHook(
      ({ query }) => usePlaceSearch("pk.test", query),
      { initialProps: { query: "Cafe" } },
    );
    rerender({ query: "Cafe Central" });

    await act(async () => { await vi.advanceTimersByTimeAsync(299); });
    expect(searchPlacesMock).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });

    expect(searchPlacesMock).toHaveBeenCalledWith("pk.test", "Cafe Central");
    expect(result.current.results).toEqual([
      { label: "Cafe Central", coordinate: [77.6, 12.9] },
    ]);
    expect(result.current.complete).toBe(true);
  });

  it("shows a retryable network error and retries the same query", async () => {
    searchPlacesMock.mockRejectedValueOnce(new Error("offline"));
    searchPlacesMock.mockResolvedValueOnce([
      { label: "Cafe Central", coordinate: [77.6, 12.9] },
    ]);
    const { result } = renderHook(() => usePlaceSearch("pk.test", "Cafe"));
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(result.current.error).toMatch(/check your network and retry/);

    act(() => result.current.retry());
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(result.current.results[0]?.label).toBe("Cafe Central");
    expect(result.current.error).toBe("");
  });
});
