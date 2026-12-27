# Google OAuth login endpoint (POST /auth/google)

**Commit:** eb9f0ff · **Date:** 2026-12-27 · **Feature:** login (Phase 2 first release)

## What was completed

- `apps/api/src/auth/auth.controller.ts`: `POST /auth/google` accepts a Google
  ID token (returned by the client-side OAuth 2.0 PKCE flow) and returns a
  session token plus the user identity.
- `apps/api/src/auth/auth.service.ts`: verifies the ID token server-side with
  `google-auth-library`, audience-checked against `GOOGLE_CLIENT_ID`; finds the
  existing `User` by `googleSub` or creates one; returns
  `{ accessToken, user: { id, googleSub, name } }`.
- `apps/api/src/auth/auth.module.ts`: wires `PrismaModule`, `AuthController`,
  `AuthService`; registered in `AppModule`.
- `apps/api/src/interfaces/auth-inputs.ts`: `GoogleLoginInput` /
  `GoogleLoginOutput` contracts.
- Tests: `auth.controller.test.ts`, `auth.service.test.ts`,
  `auth.module.test.ts` (mock `OAuth2Client` + Prisma; no network, no real
  Google credentials needed), plus `app.module.test.ts` updated for the new
  import.

## How the code works

- The mobile client completes Google OAuth 2.0 PKCE on-device and POSTs the
  resulting ID token to `/auth/google`.
- The server verifies the ID token's signature, expiry, issuer and audience
  against Google's public keys, then maps `payload.sub` to `User.googleSub`.
- First-time logins create the user row; returning logins reuse it.
- `GOOGLE_CLIENT_ID` is a required setup credential — it must be set in the
  API's `.env` (gitignored, never committed) before the endpoint works. The
  service throws at construction if it is missing, failing loud rather than
  silently accepting any token.
- Session persistence (token hash + expiry in a `Session` table) is a deliberate
  follow-up with its own Prisma migration; this login issues an opaque token
  the client sends on authenticated requests.

## Where it lives

- `apps/api/src/auth/auth.controller.ts`
- `apps/api/src/auth/auth.service.ts`
- `apps/api/src/auth/auth.module.ts`
- `apps/api/src/auth/auth.controller.test.ts`
- `apps/api/src/auth/auth.service.test.ts`
- `apps/api/src/auth/auth.module.test.ts`
- `apps/api/src/interfaces/auth-inputs.ts`
- `apps/api/src/app.module.ts` (registered AuthModule)
- `apps/api/package.json` (adds `google-auth-library`)

## Follow-up (not in this commit)

- Session persistence: `Session` Prisma model + migration, store token hash,
  check expiry on each request, revoke on logout.
- Guard the existing ride/sync/share endpoints so they require a valid session
  token (currently they accept any `userId` in the body).
- Mobile side: Google OAuth PKCE flow, storing the session token, sending it
  with requests.
