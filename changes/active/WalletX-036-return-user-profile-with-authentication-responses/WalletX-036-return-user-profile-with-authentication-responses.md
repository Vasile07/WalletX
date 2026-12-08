# WalletX-036-return-user-profile-with-authentication-responses

## Task

- **ID:** WalletX-036
- **Title:** Return User Profile with Authentication Responses
- **Status:** Active
- **Priority:** High
- **Created:** 2026-10-04
- **Updated:** 2026-11-13

## Description

Return the authenticated user's safe profile fields alongside the single access token from `POST /auth/login`, and preserve those fields in the frontend session. Preserve the ID returned by registration in the registration result without treating registration as an authenticated session. Do not introduce a second JWT or a `GET /users/me` endpoint for this purpose.

## Objective

Ensure the frontend has the current user's ID, name, and email after login or registration while continuing to use the signed access token for API authentication and authorization.

## Scope

### In scope

- Include a safe user object containing `id`, `name`, and `email` in the login response.
- Update frontend session handling to store the user object returned by login.
- Preserve the `id`, `name`, and `email` already returned by registration in the registration result.
- Add focused backend and frontend tests for the response and session data.

### Out of scope

- Issuing an ID token or any second JWT.
- Adding `GET /users/me`.
- Changes to access-token validation, authorization, or claims.
- Profile editing or additional profile fields.

## Acceptance Criteria

- [ ] Successful login returns one access token and a safe user object containing `id`, `name`, and `email`.
- [ ] The login response contains no password, password hash, or other credential data.
- [ ] The frontend persists the returned user ID, name, and email after login.
- [ ] The frontend registration result preserves the user ID, name, and email returned by the backend.
- [ ] Registration without a token does not create an authenticated frontend session.
- [ ] Protected backend operations continue to authorize requests using the verified access token, not client-supplied user profile fields.

## Implementation Tasks

- [x] Extend the backend login response and service to return safe user identity fields with the access token.
- [x] Update frontend login session handling to persist the returned user identity object.
- [x] Preserve the registration response's top-level user identity fields in the frontend registration result.
- [x] Add focused backend and frontend tests for the authentication responses and stored session.

## Dependencies

- WalletX-005, WalletX-006, WalletX-022.

## Notes

The current access token already carries the user's ID, email, and name as claims. The response's user object is for frontend session/display state only; it is not an authorization credential.
