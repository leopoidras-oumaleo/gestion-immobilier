# Refonte ImmoTracker — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite ImmoTracker from scratch: a single-user site that tracks each rental property's cumulative cash-flow on a Trade Republic–style dashboard, with per-property info, loan, transactions and equipment history.

**Architecture:** Spring Boot REST API (`/api/**`) over PostgreSQL (schema via Liquibase) computes everything, including the cash-flow series; a React SPA only displays. Session login protects the API. In dev, Vite proxies `/api` to `:8080` (same origin, no CORS).

**Tech Stack:** Java 25, Spring Boot 4.1 (web, data-jpa, validation, security, liquibase), PostgreSQL 17, Testcontainers, Lombok · React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, Recharts, react-router, TanStack Query · Docker Compose.

**Spec:** `docs/superpowers/specs/2026-12-19-refonte-immotracker-design.md`

## Global Constraints

- Backend Java Spring Boot + PostgreSQL (imposed). UI in French, amounts in euros.
- All amounts stored and sent as integer **cents** (`long` / `number`). UI formats with `Intl.NumberFormat('fr-FR', {style:'currency', currency:'EUR'})`.
- Old code is deleted; fresh database, no data migration.
- Single user; credentials from env `APP_USERNAME` / `APP_PASSWORD`. No sign-up.
- Dark mode by default; green/red used only for gain/loss.
- Loan: fixed rate, constant monthly payments, no deferral, no early repayment.
- Transaction categories (enum, exact): `LOYER, CHARGES_COPRO, FRAIS_AGENCE, TRAVAUX, TAXE_FONCIERE, ASSURANCE_PNO, FRAIS_GESTION, AUTRE_ENTREE, AUTRE_SORTIE`. Direction enum: `ENTREE, SORTIE`.
- Cash-flow rule: initial outlay (purchase date) = price + purchase fees − loan principal; minus each due loan installment (payment + monthly insurance) on its due date; plus/minus each transaction on its date. Annual property tax field is informational only.
- Package root: `fr.immotracker`. Java tests: JUnit 5 + AssertJ; frontend tests: Vitest.

## Review Focus

1. Loan whose first installment is in the future → cash-flow shows only the initial outlay, no installments (test in Task 2/6).
2. Loan fully repaid (duration elapsed) → installments stop after the last one (test in Task 2).
3. 0 % rate loan → payment = principal / months, no division by zero (test in Task 2).
4. Negative or zero amount submitted → 400 with a French message; sign comes only from direction (test in Task 4).
5. No properties at all → dashboard shows an empty state with "Ajouter un bien", API returns total 0 and empty series (test in Task 6 and Task 9).

---

### Task 1: Clean slate + backend skeleton + schema

**Files:**
- Delete: `backend/src/**`, `frontend/**`, `Jenkinsfile`, `.idea/`
- Modify: `backend/pom.xml` (keep parent 4.1 / Java 25; groupId `fr.immotracker`, artifactId `immotracker`; add `spring-boot-starter-validation`, `spring-boot-starter-security`, `spring-security-test`, `testcontainers-postgresql`)
- Create: `backend/src/main/java/fr/immotracker/ImmoTrackerApplication.java`
- Create: `backend/src/main/resources/application.properties` (datasource from env `DB_URL/DB_USER/DB_PASSWORD` with localhost defaults, `spring.jpa.hibernate.ddl-auto=validate`)
- Create: `backend/src/main/resources/db/changelog/changelog-master.xml`, `.../changes/001-schema.xml`
- Create: `docker-compose.yml` (service `db`: postgres:17, db `immotracker`, port 5432, named volume)
- Test: `backend/src/test/java/fr/immotracker/TestcontainersConfig.java`, `ImmoTrackerApplicationTests.java`

Schema (`001-schema.xml`), all money columns `BIGINT` cents:
- `property`: id, name (varchar, not null), address, postal_code, city (not null), surface_m2 (numeric(7,2)), type (varchar), construction_year (int), purchase_date (date, not null), purchase_price (bigint, not null), notary_fees, agency_fees, file_fees, guarantee_fees (bigint default 0), annual_property_tax (bigint null), notes (text)
- `loan`: id, property_id (FK unique, on delete cascade), bank, principal (bigint not null), annual_rate (numeric(6,3) not null), duration_months (int not null), first_payment_date (date not null), monthly_insurance (bigint default 0)
- `transaction`: id, property_id (FK cascade), date, amount (bigint > 0), direction, category, label, note
- `equipment`: id, property_id (FK cascade), name, replaced_on (date), cost (bigint null), brand_model, warranty_months (int null), note

- [ ] **Step 1:** Delete old code, update pom, write application class + changelog + compose.
- [ ] **Step 2:** `TestcontainersConfig` with `@ServiceConnection PostgreSQLContainer("postgres:17")`; `contextLoads()` test imports it.
- [ ] **Step 3:** Run `cd backend && ./mvnw test` → PASS (Liquibase applies, Hibernate validate OK once entities exist; until Task 3 there are no entities, so validate is trivially OK).
- [ ] **Step 4:** Commit `♻️ Repartir de zéro : squelette backend + schéma`.

### Task 2: Loan calculator (pure)

**Files:**
- Create: `backend/src/main/java/fr/immotracker/loan/LoanCalculator.java`
- Test: `backend/src/test/java/fr/immotracker/loan/LoanCalculatorTest.java`

**Interfaces:**
- Produces:
  - `static long monthlyPayment(long principalCents, BigDecimal annualRatePct, int months)` — rounded HALF_UP to the cent.
  - `static List<LocalDate> dueDates(LocalDate firstPaymentDate, int months)` — first date then +1 month each (`plusMonths(i)` from the first date, so 31st → end of month).
  - `static long remainingPrincipal(long principalCents, BigDecimal annualRatePct, int months, LocalDate firstPaymentDate, LocalDate at)` — after installments with due date ≤ `at`; never below 0.

Formula: `P · r / (1 − (1+r)^−n)` with `r = annualRatePct/1200` (MathContext.DECIMAL128); `r == 0` → `P / n`.

- [ ] **Step 1: Tests**
  - `monthlyPayment(20_000_000, new BigDecimal("3.5"), 240) == 115_992`
  - `monthlyPayment(12_000_000, BigDecimal.ZERO, 120) == 100_000`
  - `dueDates(2025-01-31, 3) == [2025-01-31, 2025-02-28, 2025-03-31]`
  - `remainingPrincipal(20_000_000, 3.5, 240, 2025-01-05, 2025-01-04) == 20_000_000`
  - `remainingPrincipal(…, at = 2045-12-31) == 0`
- [ ] **Step 2:** `./mvnw test -Dtest=LoanCalculatorTest` → FAIL (class missing).
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Same command → PASS.
- [ ] **Step 5:** Commit `✨ Calcul des mensualités de prêt`.

### Task 3: Property + loan API

**Files:**
- Create in `fr.immotracker.property`: `Property.java` (entity), `Loan.java` (entity, `@OneToOne` owned by loan, cascade ALL + orphanRemoval from property), `PropertyRepository.java`, `PropertyDto.java` (record, nested `LoanDto` record or null), `PropertyController.java`, `PropertyService.java`
- Create: `fr/immotracker/common/ApiExceptionHandler.java` (`MethodArgumentNotValidException` → 400 `{errors:{field:message}}`, `EntityNotFoundException` → 404)
- Test: `backend/src/test/java/fr/immotracker/property/PropertyControllerTest.java` (`@SpringBootTest` + MockMvc + Testcontainers, `@WithMockUser`)

**Interfaces:**
- Produces REST:
  - `GET /api/properties` → `PropertyDto[]`
  - `GET /api/properties/{id}` → `PropertyDto`
  - `POST /api/properties` → 201 `PropertyDto`
  - `PUT /api/properties/{id}` → `PropertyDto` (loan null removes it)
  - `DELETE /api/properties/{id}` → 204 (cascades)
- `PropertyDto` fields = property columns in camelCase + `loan: LoanDto|null`; read-only computed: `downPayment` (price+fees−principal), `loan.monthlyPayment`, `loan.remainingPrincipal` (at today).
- Validation: name, city, purchaseDate, purchasePrice required; money ≥ 0; loan principal > 0, rate 0–20, duration 1–480. Messages in French.

- [ ] **Step 1: Tests** — create with loan → 201 and `downPayment == price+fees−principal`, `loan.monthlyPayment == 115_992` for the Task 2 values; PUT with `loan:null` removes the loan; DELETE → 204 then GET → 404; POST without city → 400 with `errors.city`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `✨ API biens et prêts`.

### Task 4: Transactions API (+ duplicate)

**Files:**
- Create in `fr.immotracker.transaction`: `Transaction.java`, `Category.java`, `Direction.java`, `TransactionRepository.java` (`findByPropertyIdOrderByDateDesc`), `TransactionDto.java`, `TransactionController.java`
- Test: `TransactionControllerTest.java`

**Interfaces:**
- Produces REST:
  - `GET /api/properties/{pid}/transactions?category=` → `TransactionDto[]` newest first
  - `POST /api/properties/{pid}/transactions` → 201
  - `PUT /api/transactions/{id}`, `DELETE /api/transactions/{id}` → 204
  - `POST /api/transactions/{id}/duplicate` → 201, copy with `date + 1 month`
- `TransactionDto(Long id, Long propertyId, LocalDate date, long amount, Direction direction, Category category, String label, String note)`; amount must be > 0 (message « Le montant doit être positif »).

- [ ] **Step 1: Tests** — create LOYER ENTREE 65_000 then list filtered by `LOYER` returns it; duplicate of 2026-01-31 gives 2026-02-28 same amount/category; amount 0 → 400 `errors.amount`; amount −5 → 400.
- [ ] **Steps 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `✨ API transactions`.

### Task 5: Equipment API

**Files:**
- Create in `fr.immotracker.equipment`: `Equipment.java`, `EquipmentRepository.java`, `EquipmentDto.java`, `EquipmentController.java`
- Test: `EquipmentControllerTest.java`

**Interfaces:**
- Consumes: `TransactionRepository`, `Category.TRAVAUX`, `Direction.SORTIE` (Task 4).
- Produces REST: `GET/POST /api/properties/{pid}/equipments` (list newest `replacedOn` first), `PUT/DELETE /api/equipments/{id}`.
- `EquipmentDto(Long id, Long propertyId, String name, LocalDate replacedOn, Long cost, String brandModel, Integer warrantyMonths, String note, boolean createTransaction)`; `createTransaction` is write-only: when true and cost > 0, also save a TRAVAUX/SORTIE transaction (date = replacedOn, amount = cost, label = name).

- [ ] **Step 1: Tests** — create "Lave-vaisselle" cost 45_000 with `createTransaction=true` → one TRAVAUX transaction of 45_000 exists; with `false` → none.
- [ ] **Steps 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `✨ API équipements`.

### Task 6: Cash-flow service + dashboard API

**Files:**
- Create in `fr.immotracker.cashflow`: `CashflowService.java`, `CashflowPoint.java` (record `LocalDate date, long value`), `CashflowController.java`, `DashboardDto.java`
- Test: `CashflowServiceTest.java` (plain unit test, entities built in memory), `CashflowControllerTest.java`

**Interfaces:**
- Consumes: `LoanCalculator.monthlyPayment/dueDates` (Task 2), `Property`/`Loan` (Task 3), `Transaction` (Task 4).
- Produces:
  - `List<CashflowPoint> series(Property p, List<Transaction> txs, LocalDate today)` — one point per date where the value changes (events: purchase, due installments ≤ today, transactions ≤ today), cumulative, sorted, plus a final point at `today`. Same-day events merge into one point. The front draws a step line (`type="stepAfter"`), which is the spec's "point par jour" curve.
  - `GET /api/properties/{id}/cashflow` → `{ total: long, initialOutlay: long, percent: double, series: CashflowPoint[] }`
  - `GET /api/dashboard` → `DashboardDto { total, initialOutlay, percent, series, properties: [{id, name, city, total, percent}] }`; global series = merge of all property series (sum of each property's last value at every date). `percent = total / initialOutlay * 100` (0 if outlay 0).

- [ ] **Step 1: Tests**
  - Property bought 2025-01-10, price 10_000_000, fees 800_000, no loan, today 2025-03-01, LOYER +60_000 on 2025-02-05 → series `[(2025-01-10, −10_800_000), (2025-02-05, −10_740_000), (2025-03-01, −10_740_000)]`.
  - Same with loan principal 9_000_000, 3.5 %, 240 months, first payment 2025-02-15, insurance 2_000 → first point −1_800_000; point on 2025-02-15 subtracts `monthlyPayment + 2_000`.
  - Loan first payment after today → no installment points.
  - Transaction dated after today is ignored.
  - Dashboard with no property → `total 0, series []`, `properties []`.
- [ ] **Steps 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `✨ Calcul du cash-flow cumulé et API accueil`.

### Task 7: Single-user login

**Files:**
- Create: `fr/immotracker/security/SecurityConfig.java`, `AuthController.java`
- Modify: `application.properties` (`app.username=${APP_USERNAME:admin}`, `app.password=${APP_PASSWORD:changeme}`)
- Test: `SecurityTest.java`

**Interfaces:**
- Produces: `POST /api/auth/login` (JSON `{username,password}`) → 200 + session cookie, 401 otherwise; `POST /api/auth/logout` → 204; `GET /api/auth/me` → 200 `{username}` or 401. Every other `/api/**` → 401 without session (no redirect, no form login). CSRF: cookie-based token (`CookieCsrfTokenRepository.withHttpOnlyFalse()`), front sends `X-XSRF-TOKEN`.
- In-memory single user from properties, password encoded with `{bcrypt}` at startup.

- [ ] **Step 1: Tests** — `GET /api/properties` anonymous → 401; login with good creds → 200 then `/api/auth/me` → 200; bad password → 401.
- [ ] **Steps 2–4:** FAIL → implement → PASS. Run full `./mvnw test` → all PASS.
- [ ] **Step 5:** Commit `🔒 Connexion utilisateur unique`.

### Task 8: Frontend scaffold, theme, API client, login

**Files:**
- Create: `frontend/` via `npm create vite@latest frontend -- --template react-ts`, then Tailwind 4 (`@tailwindcss/vite`), shadcn/ui init (dark theme default, `class="dark"` on `<html>`), deps `react-router`, `@tanstack/react-query`, `recharts`, `vitest`.
- Create: `frontend/vite.config.ts` (proxy `/api` → `http://localhost:8080`)
- Create: `frontend/src/lib/api.ts`, `frontend/src/lib/format.ts`, `frontend/src/lib/types.ts`
- Create: `frontend/src/pages/LoginPage.tsx`, `frontend/src/components/AppLayout.tsx` (top nav: « Accueil », « Mes biens », logout), `frontend/src/App.tsx` (routes, auth guard via `/api/auth/me`)
- Test: `frontend/src/lib/format.test.ts`

**Interfaces:**
- Produces:
  - `formatEuros(cents: number): string` → `formatEuros(123456) === "1 234,56 €"` (narrow no-break spaces from Intl; test with `.replace(/\s/g,' ')`).
  - `formatSigned(cents: number): string` → `"+1 234,56 €"` / `"−1 234,56 €"`.
  - `api.get/post/put/del<T>(path, body?)` using `fetch` with `credentials:'include'` and the XSRF header; throws `ApiError {status, errors?}`.
  - `types.ts` mirrors the DTOs of Tasks 3–6 exactly (same field names).
- Routes: `/login`, `/` (Dashboard), `/biens`, `/biens/nouveau`, `/biens/:id`, `/biens/:id/modifier`.

- [ ] **Step 1:** Tests for `formatEuros` / `formatSigned` (positive, negative, zero → `"0,00 €"`, `formatSigned(0) === "0,00 €"`). Run `npx vitest run` → FAIL.
- [ ] **Step 2:** Implement, scaffold, login page. `npx vitest run` → PASS; `npm run build` → OK.
- [ ] **Step 3:** Manual: start back + `npm run dev`, log in, see the empty layout.
- [ ] **Step 4:** Commit `🎉 Nouveau frontend : thème, client API, connexion`.

### Task 9: Dashboard (Trade Republic style)

**Files:**
- Create: `frontend/src/pages/DashboardPage.tsx`, `frontend/src/components/CashflowChart.tsx`, `frontend/src/components/PeriodSelector.tsx`, `frontend/src/lib/period.ts`
- Test: `frontend/src/lib/period.test.ts`

**Interfaces:**
- Consumes: `GET /api/dashboard` (Task 6), `formatSigned` (Task 8).
- Produces:
  - `type Period = '1M'|'6M'|'1A'|'5A'|'TOUT'`
  - `slicePeriod(series: CashflowPoint[], period: Period, today: string): { points: CashflowPoint[], delta: number }` — `start = today − period` (`TOUT`: no start). If a point exists before `start`, prepend `(start, last value before start)`; keep points with date ≥ start. `delta = last value − (last value before start, or 0 if none)`.
  - `<CashflowChart series period />` — Recharts `AreaChart`, `type="stepAfter"`, no grid, no Y axis, gradient fill, green if last value ≥ 0 else red, tooltip shows date (fr-FR) + `formatEuros`. Reused by Task 11.
- Page: big `formatSigned(total)` + `percent` (1 decimal) + period delta line; chart; period selector; list of properties (name, city, signed total colored) linking to `/biens/:id`. Empty state: text « Aucun bien pour l'instant » + button « Ajouter un bien » → `/biens/nouveau`.

- [ ] **Step 1:** Tests with series `[(2025-01-10,−100),(2025-06-01,−50),(2025-12-01,−50)]`, today `2025-12-01`:
  - `'1M'` → points `[(2025-11-01,−50),(2025-12-01,−50)]`, delta `0`
  - `'1A'` → the 3 original points, delta `−50`
  - `'TOUT'` → the 3 original points, delta `−50`
  - empty series → `{points:[], delta:0}`
- [ ] **Step 2:** `npx vitest run` FAIL → implement → PASS.
- [ ] **Step 3:** Manual: dashboard with 0 then 2 properties.
- [ ] **Step 4:** Commit `✨ Accueil avec graphe de rentabilité`.

### Task 10: Properties list + property form

**Files:**
- Create: `frontend/src/pages/PropertiesPage.tsx`, `frontend/src/pages/PropertyFormPage.tsx` (create + edit)

**Interfaces:**
- Consumes: `/api/properties` CRUD (Task 3), `/api/dashboard` `properties[]` for each card's total.
- Form sections « Le bien », « Achat », « Prêt » (toggle « J'ai un prêt »). Euro inputs accept `"1 234,56"` and convert to cents (`parseEuros(s: string): number | null` in `format.ts`, add tests in `format.test.ts`: `"1 234,56"` → 123456, `"abc"` → null). Shows computed apport and mensualité returned by the API after save. Server 400 errors displayed under each field.
- Delete button on edit page with confirm dialog (shadcn `AlertDialog`) « Supprimer ce bien et toutes ses données ? ».

- [ ] **Step 1:** `parseEuros` tests → FAIL → implement → PASS.
- [ ] **Step 2:** Build pages; `npm run build` OK.
- [ ] **Step 3:** Manual: create with and without loan, edit, delete.
- [ ] **Step 4:** Commit `✨ Liste et formulaire des biens`.

### Task 11: Property detail (Infos / Transactions / Équipements)

**Files:**
- Create: `frontend/src/pages/PropertyDetailPage.tsx`, `frontend/src/components/property/InfoTab.tsx`, `TransactionsTab.tsx`, `TransactionForm.tsx`, `EquipmentTab.tsx`, `EquipmentForm.tsx`, `frontend/src/lib/categories.ts`

**Interfaces:**
- Consumes: `/api/properties/{id}`, `/api/properties/{id}/cashflow` (header + `<CashflowChart>` + `<PeriodSelector>` from Task 9), transactions API + duplicate (Task 4), equipments API (Task 5).
- `categories.ts`: French labels for each `Category` (« Loyer », « Charges de copropriété », « Frais d'agence », « Travaux », « Taxe foncière », « Assurance PNO », « Frais de gestion », « Autre (entrée) », « Autre (sortie) ») and default direction per category (LOYER, AUTRE_ENTREE → ENTREE; others SORTIE).
- Transactions tab: category filter, list (date, label, category, signed colored amount), actions Modifier / Dupliquer / Supprimer, form in a shadcn `Sheet`. Equipment tab: list + form with checkbox « Ajouter aussi la dépense en Travaux » (default checked when cost filled). After any mutation, invalidate the cashflow + dashboard queries.

- [ ] **Step 1:** Build; `npm run build` OK.
- [ ] **Step 2:** Manual: add rent, duplicate it (date +1 month), add a fridge with transaction → chart moves accordingly.
- [ ] **Step 3:** Commit `✨ Fiche bien : infos, transactions, équipements`.

### Task 12: Full Docker Compose + README

**Files:**
- Create: `backend/Dockerfile` (multi-stage, maven build → JRE 25), `frontend/Dockerfile` (build → nginx serving `dist`, `nginx.conf` proxying `/api` to `backend:8080`)
- Modify: `docker-compose.yml` (add `backend`, `frontend` on port 3000; env `APP_USERNAME`, `APP_PASSWORD`, DB vars; `.env.example`)
- Rewrite: `README.md` (French: prérequis Docker, `docker compose up --build`, http://localhost:3000, dev mode back + front)

- [ ] **Step 1:** `docker compose up --build` → open http://localhost:3000, log in, create a property, see dashboard.
- [ ] **Step 2:** Commit `🐳 Lancement complet avec Docker Compose`.
