/** Body for POST /auth/google. */
export interface GoogleLoginInput {
  /** Google ID token returned by the client-side OAuth 2.0 PKCE flow. */
  idToken: string;
}

/** Returned by POST /auth/google on successful login. */
export interface GoogleLoginOutput {
  /** Short-lived session token the client sends on authenticated requests. */
  accessToken: string;
  user: {
    id: string;
    googleSub: string;
    name: string;
  };
}
