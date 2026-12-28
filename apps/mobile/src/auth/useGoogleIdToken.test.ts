import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import appConfig from "../../app.json";

const { promptMock, state } = vi.hoisted(() => ({
  promptMock: vi.fn(async () => undefined),
  state: {
    response: null as unknown,
    config: null as unknown,
    platform: "android",
  },
}));

vi.mock("react-native", () => ({
  Platform: { get OS() { return state.platform; } },
}));

vi.mock("expo-auth-session/providers/google", () => ({
  useIdTokenAuthRequest: (config: unknown) => {
    state.config = config;
    return [{}, state.response, promptMock];
  },
}));

import { useGoogleIdToken } from "./useGoogleIdToken";

beforeEach(() => {
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID = "web-id";
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID = "android-id";
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID = "ios-id";
});

afterEach(() => {
  state.response = null;
  state.config = null;
  state.platform = "android";
  promptMock.mockClear();
  delete process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;
  delete process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
  delete process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
});

describe("useGoogleIdToken", () => {
  it("registers the Android OAuth callback scheme", () => {
    const schemes = Array.isArray(appConfig.expo.scheme)
      ? appConfig.expo.scheme
      : [appConfig.expo.scheme];
    expect(schemes).toContain(appConfig.expo.android.package);
  });

  it("uses the matching native client and requires it before prompting", () => {
    const withId = renderHook(() => useGoogleIdToken(vi.fn()));
    expect(withId.result.current.ready).toBe(true);
    expect(state.config).toEqual({
      webClientId: "web-id",
      androidClientId: "android-id",
      iosClientId: "ios-id",
    });

    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID = "";
    const withoutId = renderHook(() => useGoogleIdToken(vi.fn()));
    expect(withoutId.result.current.ready).toBe(false);
    expect(state.config).toEqual({
      webClientId: "web-id",
      androidClientId: "",
      iosClientId: "ios-id",
    });
  });

  it("uses the Web client ID for browser sign-in", () => {
    state.platform = "web";
    const withId = renderHook(() => useGoogleIdToken(vi.fn()));
    expect(withId.result.current.ready).toBe(true);

    process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID = "";
    const withoutId = renderHook(() => useGoogleIdToken(vi.fn()));
    expect(withoutId.result.current.ready).toBe(false);
  });

  it("calls onIdToken with the id token from a successful response", () => {
    state.response = {
      type: "success",
      params: { id_token: "google-id-token-123" },
    };
    const onIdToken = vi.fn();
    renderHook(() => useGoogleIdToken(onIdToken));
    expect(onIdToken).toHaveBeenCalledWith("google-id-token-123");
  });

  it("promptAsync delegates to the provider prompt", async () => {
    const { result } = renderHook(() =>
      useGoogleIdToken(vi.fn()),
    );
    await result.current.promptAsync();
    expect(promptMock).toHaveBeenCalledTimes(1);
  });
});
