import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { promptMock, state } = vi.hoisted(() => ({
  promptMock: vi.fn(async () => undefined),
  state: { response: null as unknown },
}));

vi.mock("expo-auth-session/providers/google", () => ({
  useIdTokenAuthRequest: () => [{}, state.response, promptMock],
}));

import { useGoogleIdToken } from "./useGoogleIdToken";

describe("useGoogleIdToken", () => {
  it("is ready only when a client id is configured", () => {
    const withId = renderHook(() =>
      useGoogleIdToken("client-id", vi.fn()),
    );
    expect(withId.result.current.ready).toBe(true);

    const withoutId = renderHook(() => useGoogleIdToken("", vi.fn()));
    expect(withoutId.result.current.ready).toBe(false);
  });

  it("calls onIdToken with the id token from a successful response", () => {
    state.response = {
      type: "success",
      params: { id_token: "google-id-token-123" },
    };
    const onIdToken = vi.fn();
    renderHook(() => useGoogleIdToken("client-id", onIdToken));
    expect(onIdToken).toHaveBeenCalledWith("google-id-token-123");
    state.response = null;
  });

  it("promptAsync delegates to the provider prompt", async () => {
    const { result } = renderHook(() =>
      useGoogleIdToken("client-id", vi.fn()),
    );
    await result.current.promptAsync();
    expect(promptMock).toHaveBeenCalledTimes(1);
  });
});
