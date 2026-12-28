import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import * as Google from "expo-auth-session/providers/google";

type GoogleClientIds = {
  web: string;
  android: string;
  ios: string;
};

/**
 * Starts the Google OAuth 2.0 PKCE flow and calls `onIdToken` with the
 * resulting Google ID token. Each platform uses its matching OAuth client ID.
 */
export function useGoogleIdToken(
  onIdToken: (idToken: string) => void,
): { promptAsync: () => Promise<void>; ready: boolean } {
  const clientIds: GoogleClientIds = {
    web: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? "",
    android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? "",
    ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "",
  };
  const [request, response, prompt] = Google.useIdTokenAuthRequest({
    webClientId: clientIds.web,
    androidClientId: clientIds.android,
    iosClientId: clientIds.ios,
  });
  const platformClientId =
    Platform.OS === "android"
      ? clientIds.android
      : Platform.OS === "ios"
        ? clientIds.ios
        : clientIds.web;
  const callbackRef = useRef(onIdToken);
  callbackRef.current = onIdToken;

  useEffect(() => {
    if (response?.type === "success") {
      const idToken = response.params.id_token;
      if (idToken) callbackRef.current(idToken);
    }
  }, [response]);

  return {
    promptAsync: async () => {
      await prompt();
    },
    ready: request !== null && platformClientId !== "",
  };
}
