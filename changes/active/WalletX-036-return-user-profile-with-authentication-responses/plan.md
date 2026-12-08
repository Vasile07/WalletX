# Plan: WalletX-036 — Return User Profile with Authentication Responses

## Proposed implementation

1. Extend the User Service login response to include the authenticated user's safe `id`, `name`, and `email` fields alongside the existing access token and token type. Keep a single access token and do not add `GET /users/me`.
2. Update the frontend app-state provider to consume and persist the returned login user object. Preserve the ID, name, and email from the existing top-level registration response in the registration result; do not establish a session unless registration also returns a token.
3. Keep the access token as the only source used by the backend to authenticate and authorize protected requests. Treat the response user object as frontend state only.
4. Update directly related API documentation if it describes the login response shape.

## Affected project areas

- `my-wallet-be/user-service`: login response DTO, authentication service, and focused tests.
- `my-wallet-fe/apps/shell`: login and registration session handling and focused tests.
- `docs`: login response contract, if documented.

## Verification

- Frontend shell tests: `npm.cmd test` passed (7 tests).
- Frontend shell lint: passed with two existing warnings in `DashboardPage.jsx`.
- User Service sources and tests compiled, but Gradle test workers could not start: `ClassNotFoundException: worker.org.gradle.process.internal.worker.GradleWorkerMain`.
- `git diff --check` passed.

## Questions requiring user input

- None. This plan follows the agreed design: one access token plus a safe user object, with no ID token or profile endpoint.

## Status

Implementation ready for user review. Backend test execution remains unverified because the Gradle test worker fails to start in this environment.
