<div align="center">

# 🐾 Swagger Petstore API Automation

**Pet · Store · User**  
REST API testing with Playwright, TypeScript, Zod, and Allure.

[![API Tests](https://github.com/faisalakmal/Playwright-Typescript-API/actions/workflows/api-tests.yml/badge.svg)](https://github.com/faisalakmal/Playwright-Typescript-API/actions/workflows/api-tests.yml)
![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-API%20Only-2EAD33)
![Zod](https://img.shields.io/badge/Zod-Contract%20Validation-3E67B1?logo=zod&logoColor=white)
![Allure](https://img.shields.io/badge/Allure-Reports-E84D31)

[Overview](#overview) · [Install](#install) · [Run Tests](#run-tests) · [Environment](#environment) · [Allure Reports](#reports) · [CI/CD](#ci-cd)

</div>

---

<a id="overview"></a>

## 🎯 Overview

A REST API test automation framework for **Swagger Petstore v2**, covering the
**pet**, **store**, and **user** domains. Built with Playwright `APIRequestContext`,
strict TypeScript, custom fixtures, Faker payloads, and Zod response contracts.
Tests run without browser binaries. Allure is the primary reporter, with HTML
reports generated in `allure-reports/`.

API target: `https://petstore.swagger.io/v2/`. Contract references:
[Swagger UI](https://petstore.swagger.io/) and the
[official Swagger JSON](https://petstore.swagger.io/v2/swagger.json).
The URL ending in `#/` opens the documentation; it is not the API request base URL.

### ✨ Highlights

| Feature                   | Benefit                                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| 🧩 Service Object Pattern | Centralized endpoints and HTTP requests in dedicated domain clients      |
| 📐 Zod contracts          | Detect missing fields, incorrect types, and response structure changes   |
| 🧪 Custom fixtures        | Client injection, unique payloads, and automatic cleanup                 |
| 🌍 Multiple environments  | Dev, staging, and production configured in one `.env` file               |
| ⚡ API-only execution     | No browser binaries required                                             |
| 📊 Allure diagnostics     | Status, duration, environment metadata, and request/response attachments |
| 🔁 CI/CD                  | Quality checks, scheduled tests, and report artifacts                    |

> **Reading test results:** the suite contains **22 tests**: **16 tests with passing
> assertions** and **6 expected failures** for public-demo behavior that differs
> from Swagger. Playwright/Allure count expected failures as passed; review the
> [known contract gaps](#contract-gaps) before concluding that every contract is met.
> These figures come from the Petstore migration verification, not a live status check.

### 🛠️ Tech stack

| Area                | Tools                                    |
| ------------------- | ---------------------------------------- |
| Runner & HTTP       | `@playwright/test` / `APIRequestContext` |
| Language            | Strict TypeScript                        |
| Contract validation | Zod                                      |
| Test data           | `@faker-js/faker`                        |
| Configuration       | dotenv + Zod validation                  |
| Code quality        | ESLint + Prettier                        |
| Reporting           | `allure-playwright` + Allure CLI         |
| CI/CD               | GitHub Actions                           |

## 🗂️ Project structure

```text
.github/workflows/api-tests.yml
src/
├── clients/
│   ├── base.client.ts           # HTTP wrapper, duration, diagnostics
│   ├── pet.client.ts
│   ├── store.client.ts
│   └── user.client.ts
├── fixtures/api.fixture.ts      # Client injection, payloads, cleanup
├── schemas/
│   ├── common.schema.ts
│   ├── pet.schema.ts
│   ├── store.schema.ts
│   └── user.schema.ts
├── test-data/payload.factory.ts
└── utils/
    ├── env.config.ts
    └── diagnostics.ts
tests/
├── smoke/health-auth.spec.ts
├── functional/
│   ├── pet-crud.spec.ts
│   ├── store-order.spec.ts
│   └── user-crud.spec.ts
├── schema/domain-contract.spec.ts
├── negative/
│   ├── not-found.spec.ts
│   └── known-contract-gaps.spec.ts
└── support/assertions.ts
.env.example
playwright.config.ts
tsconfig.json
package.json
package-lock.json
AGENTS.md
```

Clients build requests and return response wrappers; all assertions live in
`tests/`. Fixtures generate unique payloads and register cleanup before requests
are sent. Contracts validate test-owned entities rather than all other users'
data on the demo server. ESLint, Prettier, and strict TypeScript enforce code quality.

<a id="install"></a>

## 📦 How to install

### Prerequisites

| Tool    | Version               | Purpose                               |
| ------- | --------------------- | ------------------------------------- |
| Node.js | 24+                   | Run Playwright and development tools  |
| npm     | Included with Node.js | Install dependencies and run scripts  |
| Java    | 17+                   | Generate and open Allure HTML reports |

Check your installation:

```bash
node --version
npm --version
java -version
```

### Quick start

Open a terminal in the project root, then run:

```bash
# 1. Install dependencies
npm install

# 2. Create local configuration once; skip this if .env already exists
cp .env.example .env

# 3. Run tests; the template defaults to dev
npm test

# 4. Generate the Allure HTML report
npm run allure:generate

# 5. Open the report
npm run report
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.
Use `npm ci` for installations that follow the lockfile, including CI.
No Playwright browser installation is needed. The suite creates and deletes data
on the selected server, so use a testing deployment.

<a id="run-tests"></a>

## 🚀 How to run

### Choose a suite

| Scope                                   | Command                 |
| --------------------------------------- | ----------------------- |
| All tests                               | `npm test`              |
| Smoke: availability and basic flows     | `npm run test:smoke`    |
| Functional: CRUD lifecycles             | `npm run test:crud`     |
| Schema: response contracts              | `npm run test:schema`   |
| Negative tests and known contract gaps  | `npm run test:negative` |
| List tests without sending API requests | `npm run test:list`     |

### Choose an environment or a single test

```bash
npm run test:dev
npm run test:staging
npm run test:production

# Combine an environment and a suite
npm run test:staging -- --project=smoke

# Run a single file
npx playwright test tests/functional/pet-crud.spec.ts --project=functional

# Filter tests by title
npm test -- --grep "nonexistent"
```

### Quality checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm run format                         # fix formatting
```

<a id="environment"></a>

## 🌍 One environment file for all profiles

`.env.example` contains the configuration for **dev/staging/production**. Copy it
to `.env` once, then fill in the profiles you need. `TEST_ENV=dev` is the default.
There is no need to delete or comment out the other profiles.

```dotenv
TEST_ENV=dev
SLA_MS=2000
DEV_BASE_URL=https://petstore.swagger.io/v2/
DEV_API_KEY=special-key
DEV_AUTH_USERNAME=qa_petstore_dev
DEV_AUTH_PASSWORD=petstore-demo-password
STAGING_BASE_URL=https://petstore.swagger.io/v2/
PRODUCTION_BASE_URL=https://petstore.swagger.io/v2/
```

```bash
npm test                               # use TEST_ENV; defaults to dev
npm run test:dev                        # explicitly select dev
npm run test:staging
npm run test:production
npm run test:staging -- --project=smoke
npx cross-env TEST_ENV=production playwright test --project=negative
```

All three profiles point to the same demo server until their URLs are changed.
Profile names do not isolate backend data or require special environment headers.

| Setting                  | Default                                            | Purpose                                                |
| ------------------------ | -------------------------------------------------- | ------------------------------------------------------ |
| `TEST_ENV`               | `dev`                                              | Select dev/staging/production                          |
| `BASE_URL`               | `https://petstore.swagger.io/v2/`                  | API root; trailing slash is normalized                 |
| `API_KEY`                | Empty in the schema; `special-key` in the template | Optional demo `api_key` header                         |
| `AUTH_USERNAME`          | `qa_petstore`                                      | Prefix for unique test usernames                       |
| `AUTH_PASSWORD`          | `petstore-demo-password`                           | Dummy password for test-owned users                    |
| `SLA_MS`                 | `2000`                                             | Per-response duration limit, including network latency |
| `REQUEST_TIMEOUT_MS`     | `15000`                                            | HTTP request timeout                                   |
| `CONSISTENCY_TIMEOUT_MS` | `10000`                                            | Read-after-write polling timeout                       |
| `WORKERS`                | `1`                                                | Default worker count for the public server             |

Every setting except the `TEST_ENV` selector supports the `DEV_`, `STAGING_`, and
`PRODUCTION_` prefixes. Settings are resolved in this order: unprefixed shell/CI →
selected-profile shell/CI → selected-profile `.env` → shared `.env` → schema default.
Empty values remain intentional values; an empty key does not use another profile's
key. Shell/CLI `TEST_ENV` overrides the selector in `.env`. Unselected profiles are ignored.

The loader reads only one `.env` file from the project root. `.env.dev`,
`.env.staging`, and `.env.production` are not used. Real secrets and generated
reports are ignored by Git. The previous `AUTH_EMAIL`, `REQRES_ENV`,
`RUN_PERSISTENT_TESTS`, and `COLLECTION_SLUG` settings are no longer used.

## 🔑 Credentials and authentication limitations

The template uses **demo credentials**, not an account you need to register manually.
Tests create unique usernames from `AUTH_USERNAME` and use `AUTH_PASSWORD` as a
dummy password. Petstore's optional header is **`api_key`**, not `x-api-key`.
The public demo does not enforce production authentication: even nonexistent login
credentials return 200. Login/logout results verify demo acknowledgements, not
security enforcement or session isolation.

Petstore login sends the username/password as query parameters. Do not use real
passwords on the public server. Custom diagnostics redact passwords, tokens/keys,
and password query parameters. User-data assertions avoid exposing password values
in failure diffs. Allure includes profile and BASE_URL metadata without credentials.

<a id="coverage"></a>

## 🧪 Positive and negative coverage

| Domain | Positive coverage                                                                                     | Negative coverage                                                                                      |
| ------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Pet    | Create/read/update/delete; persisted changes; category, tags, photoUrls; three statuses               | Missing ID → 404; malformed IDs and incorrect payload types tracked as contract gaps                   |
| Store  | Inventory; orders for test-owned pets; GET, DELETE, verification of 404; quantity, complete, shipDate | Missing order GET/DELETE → 404; malformed IDs and payloads tracked as contract gaps                    |
| User   | Create/read/update/delete; login/logout; email, phone, status                                         | Missing username → 404; incorrect payload types and invalid login credentials tracked as contract gaps |

The **22 tests** consist of 4 smoke, 3 functional, 5 schema, 4 negative not-found,
and **6 known contract gap** tests. Every positive response is checked for HTTP
status, Content-Type, Zod contract, data integrity, and SLA. Petstore returns 200
for create/delete operations rather than 201/204. The v2 contract has no order
update endpoint.

<a id="contract-gaps"></a>

### 🔎 Known contract gaps in the public demo

Assertions retain Swagger's expectations rather than treating 500 as a valid result:

| Input                                              | Swagger expectation | Observed live behavior         |
| -------------------------------------------------- | ------------------- | ------------------------------ |
| Nonnumeric pet/order path ID                       | 400                 | 404 with NumberFormatException |
| Incorrect ID type in PUT pet, POST order, PUT user | 400                 | 500                            |
| Login with nonexistent credentials                 | 400                 | 200                            |

These tests use `test.fail` **only for the public demo host**. Before applying the
annotation, a test verifies that the status/body matches the known gap; network
errors and unrelated responses remain ordinary failures. If upstream fixes the
contract and the assertion passes, the runner reports an **unexpected pass**, so
the annotation must be reviewed. Custom hosts use the 400 assertion without an
expected-failure annotation.

Playwright and Allure count expected failures as **passed**. The `contract gap`
test names, `fail` annotations, and assertion/diagnostic details identify unmet
contracts. A successful exit code does not mean every upstream contract is satisfied.

### 🧹 Isolation and stability

Random numeric IDs remain within JavaScript's safe integer range; usernames use
UUIDs. Tests register IDs before writes and clean up only the resources allocated
to that test, including after assertion failures. Orders are cleaned up before pets.
Repeated cleanup accepts 200 or 404. Do not use shared example IDs 1–10 for writes.

Swagger documents GET order for IDs 1–10, but the live demo accepts unique IDs
outside that range. The suite uses large IDs to avoid overwriting shared sample
orders. Order timestamps accept Java formats such as `+0000` and are compared as instants.

`fullyParallel: true` is supported, with one worker by default. Read-after-write
checks use `expect.poll` with an explicit timeout; there are no static delays.
Test retries are disabled. The public server can still reset data, become unavailable,
or change behavior; fixtures and polling cannot guarantee a third-party server is flake-free.

<a id="reports"></a>

## 📊 How to generate & open Allure reports

```bash
npm test
npm run allure:generate                # generate HTML in allure-reports/
npm run report                         # open allure-reports/
```

`npm run allure:open` is a direct alternative to `npm run report`.
Local `npm test` does not generate HTML automatically; run the generator afterward.
CI already includes the generation step.

| Location          | Contents                                        |
| ----------------- | ----------------------------------------------- |
| `allure-results/` | Raw results, metadata, and reporter attachments |
| `allure-reports/` | Generated HTML report, including `index.html`   |
| `test-results/`   | Supporting Playwright execution artifacts       |

**What to inspect:** test status and duration, suite organization, environment
metadata, assertion details, and `api-failure-diagnostics` attachments.
For tests named `contract gap`, read the annotation and assertion even when their
overall status is counted as passed due to an expected failure.

Raw results are stored in `allure-results/`. The generator uses `--clean` for HTML
output, but raw results can accumulate across runs. Empty `allure-results/` before
a run if you want only the latest results, especially after changing API targets.
The `api-failure-diagnostics` attachment records the method, redacted URL, payload,
status, body, and duration for ordinary failures and known contract gaps.

<a id="ci-cd"></a>

## 🤖 CI/CD — GitHub Actions

GitHub Actions runs dependency installation, type checking, linting, formatting
checks, API tests, and Allure generation. Triggers include pushes to `main`, pull
requests, manual runs, and a daily schedule at 02:17 UTC / 09:17 WIB (UTC+7).
Push/PR/scheduled runs default to dev; **Run workflow → env_type** selects staging
or production. The job uses a matching GitHub Environment for variables/secrets.

- Variables: `BASE_URL`, `AUTH_USERNAME`, `SLA_MS`, `CONSISTENCY_TIMEOUT_MS`.
- Optional secrets: `PETSTORE_API_KEY`, `PETSTORE_AUTH_PASSWORD`. An empty password
  secret uses the demo default; the API key may be omitted for the public server.
- The `allure-reports` artifact contains HTML and diagnostics; `allure-results`
  contains raw results. Uploads use `if: always()` with 14-day retention, and report
  generation also runs after test failures.

Node runs tests without browsers; Java 17 is used only for Allure generation.
Fork pull requests usually do not receive secrets and can still use the public demo.
Run the workflow on GitHub to verify the actual CI integration. Update the badge's
username/repository if the repository name changes.

<a id="troubleshooting"></a>

## 🧰 Troubleshooting

<details>
<summary><strong>☕ Allure fails because Java is unavailable</strong></summary>

Ensure Java 17+ is installed and `java -version` works in the same terminal.
Check `JAVA_HOME` if Java is not detected. API tests can run without Java;
the report generator/server requires it.

</details>

<details>
<summary><strong>📁 The report is empty or includes results from previous runs</strong></summary>

Run tests before `npm run allure:generate`. For a report covering one run only,
empty the generated `allure-results/` directory, rerun the required suites, then
generate the report again. `--clean` clears HTML output, not raw results.

</details>

<details>
<summary><strong>🌍 Tests use an unexpected environment</strong></summary>

Check `TEST_ENV` in the shell/CI and `.env`; shell variables take precedence.
Use `npm run test:dev` to select dev explicitly. Inspect Allure's Environment
metadata and the corresponding profile's `BASE_URL`.

</details>

<details>
<summary><strong>🔎 A test is marked ✘, but the runner summary says passed</strong></summary>

Tests named `contract gap` use `test.fail` for verified upstream defects.
See [known contract gaps](#contract-gaps). These are distinct from new failures
caused by network issues, response changes, or other assertions.

</details>

<details>
<summary><strong>⏱️ Requests time out, resources disappear, or SLA assertions fail</strong></summary>

Check the `api-failure-diagnostics` attachment, public Petstore availability, and
the target URL. The demo server shares state with other users. Distinguish HTTP
timeouts, consistency polling limits, and SLA assertions; do not raise all limits
to hide a regression. For a controlled environment, point a profile to your own
testing deployment.

</details>

## 📚 Project references

- [Environment template](.env.example) — all profiles in one file.
- [Playwright config](playwright.config.ts) — suites, runner, and reporter.
- [API fixtures](src/fixtures/api.fixture.ts) — client injection and cleanup.
- [CI workflow](.github/workflows/api-tests.yml) — triggers, quality checks, and artifacts.
- [Development guidelines](AGENTS.md) — framework architecture and maintenance rules.
