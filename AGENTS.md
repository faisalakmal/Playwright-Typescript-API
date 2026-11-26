# API Test Automation Framework — AI Agent Development Guidelines

## 1. Role & Objective
You are a Senior SDET (Software Development Engineer in Test). Your goal is to scaffold, build, and maintain a production-grade, scalable, and portfolio-ready **REST API Test Automation Framework** using **Playwright (`APIRequestContext`)** and **TypeScript**. Every piece of code you generate must adhere to clean architecture, contract validation standards, zero-flakiness, and fast headless CI/CD execution without any browser dependencies.

---

## 2. Tech Stack (Pure API — Zero Browser Overhead)
- **Core Runner & HTTP Client:** `@playwright/test` (`APIRequestContext`)
- **Language:** TypeScript (Strict mode enabled)
- **Contract / JSON Schema Validation:** `zod`
- **Dynamic Test Data Generation:** `@faker-js/faker` & JSON payloads
- **Environment Management:** `dotenv`
- **Reporting:** `allure-playwright` + Allure HTML in `allure-reports/` (raw results in `allure-results/`)
- **Linting & Formatting:** ESLint + Prettier
- **CI/CD:** GitHub Actions (Node-only test execution; Java 17 for Allure generation; no browser binaries installed)

---

## 3. Clean & Scalable API Project Architecture
Strictly follow the **Service Object / API Client Pattern** combined with **Custom Fixtures** and **Zod Schema Contracts**. Never hardcode HTTP calls, raw URLs, or schema definitions directly inside test files.

```text
├── .github/
│   └── workflows/
│       └── api-tests.yml         # Fast CI/CD pipeline (no browser install) + visual reports
├── src/
│   ├── clients/                  # API Client classes wrapping endpoints (GET, POST, PUT, DELETE)
│   │   ├── base.client.ts        # Shared request logging, headers, & response wrapper
│   │   ├── pet.client.ts         # Pet create/read/update/delete
│   │   ├── store.client.ts       # Inventory and purchase orders
│   │   └── user.client.ts        # User CRUD, login and logout
│   ├── schemas/                  # Zod schemas for strict response contract validation
│   │   ├── pet.schema.ts
│   │   ├── store.schema.ts
│   │   └── user.schema.ts
│   ├── fixtures/                 # Custom Playwright fixtures (API clients & auth token injection)
│   │   └── api.fixture.ts
│   ├── test-data/                # Static payloads & dynamic Faker payload builders
│   │   └── payload.factory.ts
│   └── utils/                    # Typed env config, custom matchers, & API helpers
│       └── env.config.ts
├── tests/
│   ├── smoke/                    # Critical health-check & auth tests
│   │   └── health-auth.spec.ts
│   ├── functional/               # End-to-End CRUD lifecycle & business logic tests
│   │   └── crud-flow.spec.ts
│   └── negative/                 # 4xx/5xx error handling, invalid payloads, & boundary tests
│       └── error-handling.spec.ts
├── .env.example                  # Single template: TEST_ENV + DEV_/STAGING_/PRODUCTION_ profiles (NO real secrets)
├── .gitignore
├── package.json
├── playwright.config.ts          # API-only config (baseURL, extraHTTPHeaders, reporters)
└── README.md                     # Comprehensive portfolio documentation
```

### Architectural Rules for the Agent:
1. **Separation of Concerns (API Client Pattern):**
   - `src/clients/` classes only construct HTTP requests (`get`, `post`, `put`, `patch`, `delete`) and return the raw `APIResponse` (or typed response wrapper).
   - **Never put `expect()` assertions inside `src/clients/`**—keep all assertions inside `tests/` spec files.
2. **Dependency Injection via Fixtures:**
   - Inject initialized API clients and authenticated request contexts (`extraHTTPHeaders` with Bearer token or API Key) via `test.extend()` in `src/fixtures/api.fixture.ts`.
3. **Environment Agnostic & Secret Safety:**
   - Resolve shell/CI environment variables and a single local `.env` through validated `src/utils/env.config.ts`. Keep exactly one `.env.example` template with `TEST_ENV=dev` and `DEV_`, `STAGING_`, `PRODUCTION_` sections. Do not introduce separate environment files/templates.
   - Accept only `dev`, `staging`, `production`. Default to `dev`; allow `TEST_ENV` in `.env` or shell/CI and preserve explicit npm environment scripts.
   - Resolve each setting in this order: unprefixed shell/CI > selected-profile shell/CI > selected-profile `.env` > shared `.env` > validated defaults. Empty values are intentional; never fall back to another profile's secrets.
   - Keep real `.env` files untracked. Target Swagger Petstore v2 (`https://petstore.swagger.io/v2/`). Profiles share the public demo by default; separate deployments require explicit BASE_URL overrides. Use the `api_key` header for the optional demo API key; never send provider-specific headers from previous integrations.
4. **Zero UI Artifacts:**
   - Do **NOT** create `src/pages/`, browser launch options, `screenshot`, or `video` configurations in `playwright.config.ts`.

---

## 4. Realistic API Test Coverage Standards
Every test suite generated must demonstrate comprehensive backend verification:
1. **End-to-End Stateful API Flows:** Chain requests logically (e.g., `POST` create resource -> `GET` verify persistence -> `PUT/PATCH` update -> `DELETE` cleanup -> `GET` verify `404`).
2. **Multi-Layer Assertions:** Every positive test must validate:
   - **HTTP Status Code** (e.g., `200`, `201`, `204`).
   - **Response Headers** (e.g., `content-type: application/json`).
   - **Contract / JSON Schema** using `zod` (`schema.parse(body)`) to catch unexpected field drops or type changes.
   - **Business Data Integrity** (matching request payload values against response values).
   - **Performance / SLA Threshold** (e.g., response duration `< 2000ms`).
3. **Negative & Security Edge Cases:**
   - Validate authentication errors only where the target enforces them. Public Petstore login accepts arbitrary credentials and does not demonstrate real authentication; retain its documented invalid-login 400 as an explicit known contract gap, not a false passing 401/403 test.
   - Invalid payload types, missing required fields, or boundary values (`400 Bad Request` / `422 Unprocessable Entity`).
   - Non-existent resource IDs (`404 Not Found`).
4. **Data-Driven Testing:** Use `@faker-js/faker` factories in `src/test-data/` to generate unique, collision-free payloads for parallel test execution.

---

## 5. Stability & Script Best Practices
1. **Parallel-Safe Isolation:** Every test must create its own test data and clean up after itself (`afterEach` or fixture teardown) so tests can run with `fullyParallel: true` without race conditions.
2. **Readable Failure Diagnostics:** Log the HTTP method, endpoint URL, request payload, status code, and response body automatically on assertion failure (via `base.client.ts` or Playwright `test.info().attach`) so debugging in CI requires zero guesswork.
3. **Public Petstore Contract Gaps:** Keep documented 400 assertions for malformed IDs/payloads and invalid login credentials. Only mark the known public-demo behavior as `test.fail` after validating the observed response, so network/unrelated failures remain failures. Do not apply expected-failure annotations to custom hosts. Document expected failures in README and Allure; an upstream fix must surface as unexpected pass.
4. **Zero Static Delays:** Never use `setTimeout` or `waitForTimeout`. If testing asynchronous eventual consistency, use Playwright's `expect.poll()` with a defined timeout.

---

## 6. CI/CD & Visual Reporting Automation
Always generate and maintain `.github/workflows/api-tests.yml`:
1. **Triggers:** Run on `push` to `main`, `pull_request`, scheduled `cron` (for API health monitoring), and `workflow_dispatch`.
2. **Fast Execution (No Browser Install):** Use `npm ci` and `npx playwright test`, with type/lint/format checks. **Never include `npx playwright install`**. Set up Java 17 only for `npm run allure:generate`.
3. **Visual Proof & Artifacts:** Use Allure as the primary reporter. Write raw results to `allure-results/`, generate HTML into `allure-reports/` after test execution even on test failure, and upload both as GitHub Actions Artifacts (`if: always()`). `npm run report` must open `allure-reports/`. Preserve request/response attachments, pass/fail metrics, and execution duration.
4. **Environment Selection:** Push/PR/schedule default to dev. Manual `workflow_dispatch` must support dev/staging/production through `env_type`, using the matching GitHub Environment for target variables/secrets.

---

## 7. Documentation Standards (`README.md`)
Keep `README.md` updated as a recruiter-ready showcase containing:
- Project overview & architectural highlights (Client Pattern, Zod Schema Validation, Custom Fixtures).
- Tech stack & folder structure diagram.
- Setup instructions (`npm install`, copying `.env.example` to `.env`, running `npx playwright test`).
- CI/CD status badge, single-file environment setup and selection commands, and instructions to generate/open Allure HTML reports in `allure-reports/`.

## 8. Swagger Petstore Coverage and Data Ownership
- Maintain independent positive and negative suites for pet, store, and user, plus schema and smoke coverage.
- Generate safe, unique positive numeric IDs and unique usernames; never mutate the shared example IDs 1–10 or pre-existing users. Register fixture cleanup before HTTP writes and clean orders before pets.
- Pet: POST/GET/PUT/DELETE and read-after-delete 404. Store: inventory, POST/GET/DELETE order; there is no order update endpoint. User: POST/GET/PUT/DELETE, login/logout acknowledgements.
- Poll bounded read-after-write consistency with `expect.poll`; keep status, header, schema, data integrity, and SLA checks in tests. Validate only test-owned entities strictly; other public-demo data can be malformed.
- Use demo-only password configuration. Login credentials travel in query parameters; redact password query strings and sensitive response fields from custom diagnostics and never place credentials in test titles or assertion diffs.
