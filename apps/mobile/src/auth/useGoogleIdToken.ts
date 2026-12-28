import { useEffect, useRef } from "react";
import * as Google from "expo-auth-session/providers/google";

/**
 * Starts the Google OAuth 2.0 PKCE flow and calls `onIdToken` with the
 * resulting Google ID token. `clientId` is the public OAuth web client id
 * (EXPO_PUBLIC_GOOGLE_CLIENT_ID); the API verifies the token server-side.
 */
export function useGoogleIdToken(
  clientId: string,
  onIdToken: (idToken: string) => void,
): { promptAsync: () => Promise<void>; ready: boolean } {
  const [request, response, prompt] = Google.useIdTokenAuthRequest({
    webClientId: clientId || undefined,
    androidClientId: clientId || undefined,
  });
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
    ready: request !== null && clientId !== "",
  };
}
