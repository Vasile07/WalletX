# WalletX-045-implement-java-aws-lambda-localstack

## Task

- **ID:** WalletX-045
- **Title:** Implement Java AWS Lambda with LocalStack
- **Status:** Todo
- **Priority:** High
- **Created:** 2026-12-08
- **Updated:** 2026-12-08

## Description

Replace the in-process low-balance function with a Java AWS Lambda function while preserving the existing low-balance notification behavior. Provide a local development and integration-testing workflow using LocalStack from Java.

## Objective

Run the low-balance notification logic as an AWS Lambda function, invoke it from the Wallet Service after the balance transaction commits, and verify the end-to-end behavior locally without requiring an AWS account.

## Scope

### In scope

- Implement a deployable Java Lambda handler for low-balance events.
- Invoke the Lambda from the Wallet Service after its balance transaction commits, using the AWS SDK for Java 2.x.
- Use LocalStack for local Lambda execution and integration testing, with Java support through the Testcontainers LocalStack module.
- Configure local and AWS Lambda endpoints and credentials without hardcoding environment-specific values or secrets.
- Preserve the existing RON threshold-crossing behavior and authenticated notification delivery to the API Gateway.
- Document local setup, required environment variables, and verification steps.

### Out of scope

- Provisioning or deploying production AWS infrastructure and accounts.
- Changing wallet balance ownership, transaction semantics, or the user-facing SSE notification contract.
- Replacing LocalStack with another local AWS emulator.

## Acceptance Criteria

- [ ] A balance update that crosses the configured RON threshold invokes the Java Lambda only after the balance transaction commits.
- [ ] The Lambda emits a low-balance notification only when the previous balance was at or above the threshold and the new balance is below it; non-RON balances do not produce alerts.
- [ ] The Lambda delivers notifications through the existing authenticated API Gateway endpoint.
- [ ] LocalStack can run the Lambda locally, and an automated integration test verifies a threshold crossing without connecting to AWS.
- [ ] Existing low-balance behavior remains covered by tests, including no alert when the threshold is not crossed.
- [ ] LocalStack credentials and any required auth token are supplied through environment configuration and are not committed.
- [ ] Local development and test instructions are documented.

## Implementation Tasks

- [ ] Add a Java Lambda handler and package it as an AWS-compatible deployment artifact.
- [ ] Add AWS SDK for Java 2.x invocation to the Wallet Service and configure LocalStack/AWS endpoints through environment-specific settings.
- [ ] Add LocalStack integration-test support using Testcontainers and verify the notification flow.
- [ ] Update Docker Compose and project documentation for local execution and required configuration.

## Dependencies

- WalletX-015, WalletX-016, WalletX-025.

## Notes

- LocalStack is language-independent; the Java integration is AWS SDK for Java 2.x plus the Testcontainers LocalStack module. See [Testcontainers LocalStack documentation](https://java.testcontainers.org/modules/localstack/) and [AWS Java Lambda handler documentation](https://docs.aws.amazon.com/lambda/latest/dg/java-handler.html).
- The Testcontainers LocalStack documentation notes that a `LOCALSTACK_AUTH_TOKEN` is required for the LocalStack image starting March 23, 2026. Supply it securely through the environment and never commit it.
- Follow WalletX's Java convention: implement the handler and event DTOs as regular classes, not Java records.
