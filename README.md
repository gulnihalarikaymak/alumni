<div align="center">

# 🎓 Alumni Tracking System (ATS)

**A web system that helps a university stay in touch with its graduates:**
who they are, where they work, and how they can help the students who come after them.

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-323330?style=for-the-badge&logo=javascript&logoColor=F7DF1E)
![Docker](https://img.shields.io/badge/Docker_Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)

### 🌍 Live site: **[alumni-o7cj.onrender.com](https://alumni-o7cj.onrender.com)**

The free server sleeps when nobody visits, so the first page can take up to a minute to open.

[![CI](https://github.com/gulnihalarikaymak/alumni/actions/workflows/ci.yml/badge.svg)](https://github.com/gulnihalarikaymak/alumni/actions/workflows/ci.yml)
![Progress](https://img.shields.io/badge/progress-week_11_of_14-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![AI](https://img.shields.io/badge/AI_assistant-Claude_Code-D97757?style=flat-square)

[Quick start](#2-quick-start) · [Architecture](#4-how-the-code-is-organised) · [Data model](#5-data-model) · [Roadmap](#6-roadmap) · [DDD.md](DDD.md) · [BRAND.md](BRAND.md) · [DESIGN.md](DESIGN.md) · [TODO.md](TODO.md)

</div>

---

> [!NOTE]
> **Web Programming (YBSB3001)** · Istanbul University, Faculty of Economics, MIS · Fall 2026<br/>
> **Author:** [@gulnihalarikaymak](https://github.com/gulnihalarikaymak)<br/>
> **Status:** Users, announcements, job postings and job applications: CRUD as web pages and a JSON API, in MVC, stored in PostgreSQL through Prisma, with a request logger, 404 and 5xx error handling and an error log file. Sign-up, login and an admin panel (week 9); e-mail through Mailtrap, a breached-password check and a bot check as outside services (week 10); a free live site on Render with a Neon database (week 11). On my own initiative: events with registrations, a public-holiday warning (Nager.Date), an admin dashboard, a searchable alumni directory, career and education history, connection requests and notifications.

## Contents

- [Live](#live)
1. [What the system is](#1-what-the-system-is)
2. [Quick start](#2-quick-start)
3. [Stack and why](#3-stack-and-why)
4. [How the code is organised](#4-how-the-code-is-organised) · [Layers](#layers) · [Outside services](#outside-services) · [Auth](#auth)
5. [Data model](#5-data-model)
6. [Roadmap](#6-roadmap)
7. [Working with an AI assistant](#7-working-with-an-ai-assistant)
8. [Security and privacy](#8-security-and-privacy)
9. [Conventions](#9-conventions)
10. [Limitations](#10-limitations)
11. [Credits and license](#11-credits-and-license)

---

## Live

**https://alumni-o7cj.onrender.com** · health check: [`/api/health`](https://alumni-o7cj.onrender.com/api/health?format=json) ·
[![CI](https://github.com/gulnihalarikaymak/alumni/actions/workflows/ci.yml/badge.svg)](https://github.com/gulnihalarikaymak/alumni/actions/workflows/ci.yml)

```mermaid
flowchart LR
    P["git push"] --> CI{"GitHub Actions<br/>ci.yml"}
    CI -->|"green"| R["Render deploys<br/>(checksPass)"]
    CI -->|"red"| X["not deployed:<br/>the old version stays live"]
    R --> H{"/api/health<br/>200?"}
    H -->|"yes"| L["🌍 live"]
    H -->|"503"| X
```

- **CI gate** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)): on every push and pull request GitHub Actions compiles the backend, builds the image from `backend/Dockerfile`, starts it against an empty PostgreSQL 18 (migrations, demo seed and the admin account run as on the live site's first start), waits for `/api/health` to answer `200`, then runs smoke tests: the landing page, announcements and job postings from the database, `401` for users without a login, `404` for a missing record, and the admin logging in and reading users and notifications. The admin values exist only for that run.
- **Continuous deployment**: [`render.yaml`](render.yaml) sets `autoDeployTrigger: checksPass`, so Render deploys a push to `main` only once CI has passed on that commit. (The service was created by hand, so the same setting is chosen in Render → Settings → Build & Deploy → Auto-Deploy: **After CI Checks Pass**.) A deploy then goes live only when `/api/health` answers `200`.
- **Health check**: `/api/health` runs `SELECT 1` and answers `200` with `database: "up"`, or `503` with `status: "error"` and `database: "down"` when the database does not answer within 2 seconds. A container that starts but cannot reach Neon is therefore never put live, and the reason goes to the server log.
- **Gate check**: to see the gate work, push a commit that breaks the check (for example a wrong `DATABASE_URL` in the workflow's `docker run`): the CI badge turns red and Render does not deploy it. Reverting it turns CI green and Render deploys by itself.
- **Free tier**: the Render web service sleeps after 15 minutes without visitors, so the first request after that takes about a minute; Neon's free PostgreSQL has 1 GB of storage and does not expire. Secrets (`DATABASE_URL`, the admin account, Mailtrap and Turnstile keys) are set in Render, never committed (`sync: false`).
- **How to deploy from scratch**: [Deploy (Render + Neon)](#deploy-render--neon).

---

## 1. What the system is

Universities lose sight of their students at graduation: contact details go stale, career outcomes live in spreadsheets, and students who would gain from an alumnus's advice never meet one. ATS is one place for all of that.

```mermaid
flowchart LR
    S(["🧑‍🎓 Student"])
    A(["👔 Alumni"])
    ST(["🏛️ Staff"])
    AD(["🛡️ Admin"])
    V(["👀 Visitor"])

    ATS{{"🎓 ATS"}}

    S -- "search directory<br/>apply to job postings<br/>request mentorship" --> ATS
    A -- "update profile & career<br/>choose visibility<br/>offer mentorship" --> ATS
    ST -- "organise events<br/>read aggregate reports" --> ATS
    AD -- "approve sign-ups<br/>manage roles" --> ATS
    V -. "aggregate figures only" .-> ATS
```

| Role | What they can do *(planned)* |
|---|---|
| 🧑‍🎓 **Student** | Search the alumni directory, apply to job postings, request mentorship, register for events |
| 👔 **Alumni** | Keep profile and career history current, choose who sees what, apply to job postings, offer mentorship |
| 🏛️ **Staff** | Organise events, read aggregate reports on where graduates work |
| 🛡️ **Admin** | Approve sign-ups, manage accounts and roles |

> [!IMPORTANT]
> This describes the planned access model. Since week 9 people sign up, an admin approves them, and changes and personal data need a login; only the admin panel and user changes check the role. What each role may do today is in [Auth](#auth); the other role and ownership checks come in a later week. All records are synthetic.

### Scope

```mermaid
flowchart LR
    subgraph CORE["🟢 Implemented features"]
        c1[Users & announcements]
        c2[Job postings & applications]
        c5[Events]
        c4[Searchable directory]
        c3[Career & education history]
    end
    subgraph LATER["🔵 After midterm"]
        l1[Accounts & roles]
        l2[Access rules]
        l3[Mentorship & connections]
        l4[Notifications & reports]
    end
    subgraph EXTRA["🟡 If time allows"]
        e1[Map view]
        e2[Messaging]
        e3[CSV import]
        e4[E-mail]
    end
    subgraph OUT["⛔ Out of scope"]
        o1[Payments]
        o2[Mobile apps]
        o3[Real university systems]
    end
    CORE --> LATER --> EXTRA
```

Job postings and applications were added to the core in class (week 6). Error handling and logging came in week 7.

---

## 2. Quick start

> [!TIP]
> **Requirements:** Git and Docker with Compose v2. Nothing else: no local Node.js or PostgreSQL. A `.env` file is only needed for the first admin account (see [Auth](#auth)).

```bash
git clone https://github.com/gulnihalarikaymak/alumni.git
cd alumni
docker compose up --build
```

```mermaid
flowchart LR
    U(["💻 Browser / Postman / curl"])

    subgraph DC["🐳 docker compose"]
        direction LR
        BE["⚙️ backend<br/>NestJS · :3000"]
        DB[("🐘 db<br/>PostgreSQL 18<br/>127.0.0.1:5432")]
        VOL[("💾 volume<br/>alumni-db-data")]
    end

    U -->|"HTTP"| BE
    BE -->|"Prisma · waits for db healthcheck"| DB
    DB --- VOL
```

| Address | What it is |
|---|---|
| `http://localhost:3000/` | Public Beyond the Years landing |
| `http://localhost:3000/platform` | ATS workspace (needs a login; visitors are sent to `/login`) |
| `http://localhost:3000/users` | 📄 Web pages for users |
| `http://localhost:3000/announcements` | 📄 Web pages for announcements |
| `http://localhost:3000/job-postings` | 📄 Web pages for job postings, and each posting's applications |
| `http://localhost:3000/job-applications` | 📄 Web pages for all job applications |
| `http://localhost:3000/events` | 📄 Web pages for events: upcoming first, then past ones |
| `http://localhost:3000/register` | 📄 Sign-up page for students, graduates and staff (`POST /api/register`) |
| `http://localhost:3000/login` | 📄 Login page; the header button switches between Log in and Log out (`/api/auth`) |
| `http://localhost:3000/forgot-password` | 📄 Forgot my password: e-mails a one-hour link to `/reset-password` through Mailtrap |
| `http://localhost:3000/admin` | 🛡️ Admin panel (ADMIN only): approve accounts, change roles and status, delete users, links to manage the content |
| `http://localhost:3000/account` | 👤 My account (any login): your own details, plus your alumni profile and applications, or shortcuts, by role |
| `http://localhost:3000/404` | 📄 The generic "Page not found" page; invalid web requests are redirected here |
| `http://localhost:3000/api/...` | 🔌 JSON API for the same data (`users`, `announcements`, `job-postings`, `job-applications`) |
| `http://localhost:3000/api/swagger` | 📘 Interactive API docs |
| `http://localhost:3000/api/health` | 💚 Health check (JSON for curl, a status page in a browser); `503` when the database does not answer |

Compose runs two services, `db` and `backend`. NestJS serves the public home at `/`, the ATS workspace at `/platform` and the JSON API on the same origin. The workspace reads and writes data through that API. The [backend guide](backend/README.md#browser-entry-points) maps the browser entry points to their source files.

The [Postman collection](postman/) covers normal user requests and error cases (`400`, `404`, `409`) for all four resources. Each error-case folder creates its test records in Setup and deletes them in Cleanup. Run it from top to bottom.

<details>
<summary><b>🛠️ Everyday commands</b> (click to expand)</summary>

| Task | Command |
|---|---|
| Rebuild after code changes | `docker compose up --build` |
| Follow the API logs (one line per request) | `docker compose logs -f backend` |
| Read the error log (failed requests with their reasons) | open `backend/logs/error.logs` (created on the first error) |
| Stop, keep the data | `docker compose down` |
| Stop and **delete the database** (volume `alumni-db-data`) | `docker compose down -v` |
| Create a migration after editing `schema.prisma` | `cd backend` then `npx prisma migrate dev --name <change>` (with `db` running) |
| See which migrations are applied | `docker compose exec backend npx prisma migrate status` |
| Add **more** synthetic demo data | `cd backend` then `npx prisma db seed` (dev host with Node.js and `db` running; adds, never deletes) |

Migrations in `backend/prisma/migrations/` are applied automatically when the backend container starts. An **empty** database is then filled with synthetic demo data automatically on first start, so `docker compose up` on a fresh volume already has something to show. It is idempotent (once there is at least one user it does nothing), and `AUTO_SEED=false` turns it off.

Settings (database name, user, password, ports) have defaults in `docker-compose.yml`. To change one, copy `.env.example` to `.env`. If a port is taken, set `DB_PORT` or `BACKEND_PORT` there. For this checkout's review address, use `BACKEND_PORT=3111`, run `docker compose up --build`, and open `http://localhost:3111/`. Every page and asset uses that same address. NestJS always listens on port 3000 inside Docker. A static file server only previews HTML and cannot run the workspace or API.

For independent checkouts, give each a distinct `COMPOSE_PROJECT_NAME`, host ports and `DB_VOLUME` in its local `.env`. Keep the volume name stable to reopen the same data. The default volume is `alumni-db-data`.

</details>

> [!WARNING]
> `docker compose down -v` deletes the database volume. Use `docker compose down` to keep your data.

---

### Verify a delivery

Use the configured application address throughout these checks. With the default
settings it is `http://localhost:3000`. With `BACKEND_PORT=3111` it is
`http://localhost:3111`. A fresh database contains synthetic seed records.

1. Run `docker compose up --build -d`, then `docker compose ps`. Check that the database is healthy and the backend is running.
2. Open the home page. Follow its links to the workspace, announcements, opportunities, applications and users. Check that images, fonts and styles load.
3. In Announcements, create a uniquely named synthetic record, edit it and confirm the saved result.
4. Run `docker compose down` and `docker compose up -d`. Confirm that the same record remains, then delete only the record created for this check.
5. Send an invalid announcement body through Swagger or Postman and check for `400`. Request a missing API record and check for `404`. Exercise the existing `409` scenarios in `postman/`.
6. Open `/api/health?format=json`. Check for `status: "ok"` and `database: "up"`; with the database stopped (`docker compose stop db`) it answers `503` with `database: "down"`.
7. For visual changes, check a narrow screen, keyboard navigation, chapter and gallery controls, and reduced motion.

Read failure details with `docker compose logs backend` and
`backend/logs/error.logs`. Keep verification records synthetic and report any
step that could not be completed.

### Deploy (Render + Neon)

**Live site: https://alumni-o7cj.onrender.com** (health check: [`/api/health`](https://alumni-o7cj.onrender.com/api/health?format=json)).

The live site runs for free on two services (week 11). [Render](https://render.com) builds and runs the backend from
the same `backend/Dockerfile`; [Neon](https://neon.tech) holds the PostgreSQL database in place of the `db` container.
Render's own free PostgreSQL is deleted 30 days after it is created, which is why the database is on Neon.
The settings are in [`render.yaml`](render.yaml), Render's counterpart of `docker-compose.yml`.

```mermaid
flowchart LR
    U(["🌍 Anyone<br/>Browser / Postman"])
    GH["🐙 GitHub<br/>main branch"]
    BE["⚙️ Render web service<br/>backend/Dockerfile · free"]
    DB[("🐘 Neon<br/>PostgreSQL · free")]

    GH -->|"push = new deploy"| BE
    U -->|"HTTPS · *.onrender.com"| BE
    BE -->|"Prisma · DATABASE_URL · SSL"| DB
```

1. **Database.** Sign up at neon.tech and create a project (region: Frankfurt). Under **Connect**, copy the
   *direct* connection string (not the pooled one, so `prisma migrate deploy` works). It ends in `?sslmode=require`;
   remove `&channel_binding=require` if it is there.
2. **Site.** Sign in at render.com with GitHub. Render asks for a card to verify the account (a temporary $1
   authorization, not a charge), even for free services. Choose **New → Web Service**, pick this repository and copy
   the settings of `render.yaml`: language **Docker**, branch `main`, region **Frankfurt**, root directory `backend`,
   instance type **Free** (the form selects a paid one by default; the bar at the bottom must say **$0 / month**) and,
   under **Advanced**, health check path `/api/health`. (**New → Blueprint** reads `render.yaml` and does the same.)
   Add four environment variables: `DATABASE_URL` (from step 1), `ADMIN_EMAIL` and `ADMIN_PASSWORD` (your own
   admin account; never the example values of `.env.example`, which are public in this repository), and `APP_URL`.
   The address is only known once the service exists: put a placeholder first, then set it to
   `https://<name>.onrender.com` under **Environment**. An `https://` address also marks the login cookie Secure.
3. **First start.** The container applies the migrations to Neon, fills the empty database with synthetic demo data
   and creates the admin account. The deploy goes live once `/api/health` answers `200`, which needs the database.
   Under **Settings → Build & Deploy**, set Auto-Deploy to **After CI Checks Pass** (as `render.yaml` says), so only
   commits that pass [CI](#live) are deployed.
4. **Check** from another device (a phone, not your own computer): `https://<name>.onrender.com/api/health?format=json`
   shows `status: "ok"`, the home page opens, and you can log in as the admin.

Every push to `main` deploys again. To turn on e-mail (Mailtrap) or real Turnstile keys, add the same variables as in
`.env.example` under **Environment**; left out, mailing is off and the bot check is skipped. The live site has both:
Mailtrap with the same sandbox inbox as development, and a Turnstile widget made for its own address
(Cloudflare dashboard → Turnstile → Add widget, hostname `alumni-o7cj.onrender.com`, mode Managed).
The free web service sleeps after 15 minutes without visitors, so the first request after that takes about a minute.
Neon's free plan gives 1 GB of storage and does not expire.

## 3. Stack and why

```mermaid
flowchart TB
    FE["🖼️ Browser workspace<br/><i>HTML · CSS · JavaScript</i>"]
    BE["⚙️ NestJS · TypeScript · Node.js<br/><i>public files + JSON API</i>"]
    ORM["🔷 Prisma<br/><i>schema · migrations · typed queries</i>"]
    DB[("🐘 PostgreSQL 18")]

    FE -->|"JSON over HTTP"| BE --> ORM --> DB
```

| Layer | Choice | ✅ Why | ⚠️ Weakness |
|---|---|---|---|
| Back end | TypeScript, Node.js, NestJS | NestJS separates controllers, services, middleware, guards and pipes for the weekly coursework | CPU-heavy work blocks the single thread unless moved to a worker |
| Database | PostgreSQL 18 | The data is relational: people, degrees, careers, events, applications. Foreign keys, constraints and transactions do real work | Scaling writes across servers is hard; needs routine backups and maintenance |
| Data access | Prisma | Readable schema, migrations as files in git, type-safe queries | Weak support for geospatial types |
| Current front end | HTML, CSS and JavaScript served by NestJS | Workspace forms use the same JSON API as Postman. The frontend has no build step | Database-backed pages require JavaScript and the running API |
| Planned front end | React, TypeScript, Vite *(planned for week 10, not given in class)* | Builds on the earlier Figma → React course work | Introduces a separate client build |
| Packaging | Docker Compose | Required by the course; same environment for everyone | Slow first build, memory-hungry on Windows/macOS |

<details>
<summary><b>Alternatives considered</b></summary>

| Option | Why not |
|---|---|
| ASP.NET Core | A second language to defend |
| Django | Its admin would do the work I am supposed to build |
| Express | Too unstructured |
| MySQL | Weaker constraints |
| MongoDB | The data is relational |

</details>

---

## 4. How the code is organised

### Layers

The server is built in layers. A request goes down through the layers and the answer comes back up the same way. Each layer only calls the layer right below it. So a change in one layer, for example a new database or a new mail provider, stays in that layer.

```mermaid
flowchart TB
    P["🖥️ Presentation<br/><i>browser pages · Postman · curl</i>"]

    subgraph SERVER["⚙️ NestJS server"]
        direction TB
        MW["Middleware<br/><i>request logger · auth</i>"]
        C["Controller<br/><i>route · status code · JSON</i>"]
        S["Service<br/><i>validation · business rules</i>"]
        M["Model<br/><i>Prisma queries for one table</i>"]
        PS["PrismaService<br/><i>the one shared connection</i>"]
        F["Exception filters<br/><i>404 and 5xx Guardians · error log</i>"]
    end

    DB[("🐘 PostgreSQL 18")]
    OUT["📬 Outside services<br/><i>Mailtrap · Pwned Passwords · Turnstile · Nager.Date</i>"]

    P -->|"HTTP · JSON"| MW --> C --> S --> M --> PS --> DB
    S -->|"MailService · PwnedPasswordsService"| OUT
    C -. "an error is thrown" .-> F -. "safe JSON or error page" .-> P
```

| Layer | Its job | It does not | Where |
|---|---|---|---|
| 🖥️ **Presentation** | Show records and forms, send JSON, show the errors the API returns | Hold business rules: Postman skips this layer and gets the same rules | `backend/public/` |
| 🚧 **Guard** | Runs after the middleware, just before one controller route, and decides whether that request may go on: `TurnstileGuard` asks Cloudflare whether the sender is a human (`400` if not) | Run on every route; it is put only where it is needed with `@UseGuards` | `turnstile/turnstile.guard.ts` |
| 🚦 **Middleware** | Runs on every request before the controller: writes the log line, reads the login cookie, answers `401` or `403` | Read or change a feature's records | `common/logger.middleware.ts`, `auth/auth.middleware.ts` |
| 🎛️ **Controller** | Map a route to one service call and return the status code (`200`, `201`, `204`) and the JSON | Validate input or query the database | `*/api-*.controller.ts` |
| 🧠 **Service** | Validate input and apply the rules (a user starts as `PENDING`, one application per posting); throw `400`, `404` or `409` | Read the HTTP request or write SQL | `*/*.service.ts` |
| 🗃️ **Model** | Read and write one table through Prisma | Decide what is allowed | `*/*.model.ts` |
| 🔌 **PrismaService** | The one database connection all models share | | `prisma/prisma.service.ts` |
| 🐘 **Database** | Store the rows; foreign keys and unique keys are the last safety net | | PostgreSQL 18, Compose service `db` |
| 🛡️ **Exception filters** | Turn a thrown error into one JSON shape or an error page and add it to `logs/error.logs` | Show SQL, table names or stack traces to the client | `common/not-found.filter.ts`, `common/server-error.filter.ts` |

Paths are under `backend/src/` unless they start with `backend/`. The users feature as an example: `api-user.controller.ts` → `users.service.ts` → `user.model.ts`. The next section follows one request through these files.

### Outside services

Some work is not done by our server but by another company's service on the internet: sending e-mail, checking passwords against data breaches, telling humans from bots, knowing the public holidays, sending invoices, or answering with an AI model. The server talks to them over the network, the same way a browser talks to our server.

```mermaid
flowchart LR
    ATS["⚙️ ATS server<br/>NestJS"]
    A["📧 Service A<br/>mailing"]
    B["🧾 Service B<br/>mail · invoices"]
    AI["🤖 Service C<br/>AI"]
    HIBP["🔐 Service D<br/>Pwned Passwords"]
    ND["📅 Service F<br/>Nager.Date"]
    CF["🤖 Service E<br/>Cloudflare Turnstile"]

    ATS -- "send this e-mail" --> A
    A -- "accepted · message id" --> ATS
    A -. "delivered · bounced (webhook)" .-> ATS
    ATS <-->|"request · answer"| B
    AI -. "answer" .-> ATS
    ATS -- "first 5 characters of a hash" --> HIBP
    HIBP -- "leaked hashes with that start" --> ATS
    ATS -- "is this token real?" --> CF
    CF -- "success: true / false" --> ATS
    ATS -- "holidays of 2027 in TR?" --> ND
    ND -- "a list of dates" --> ATS
```

| Service | What it would do for ATS | Status |
|---|---|---|
| 📧 **Mailing** | Send e-mails from the system (see [Mailing](#mailing)) | ✅ Week 10 through the [Mailtrap](https://mailtrap.io) Email Sandbox: sign-up, password reset, the admin's mail test. Approval e-mails are planned |
| 🤖 **Bot check** | Stop bots on sign-up and "forgot my password" (see [Bot check](#bot-check)) | ✅ Week 10 with [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/); test keys by default |
| 📅 **Public holidays** | Mark an event that falls on a Turkish public holiday (see [Public holidays](#public-holidays)) | ✅ After week 10 with [Nager.Date](https://date.nager.at): events list, event page and event form |
| 🔐 **Breached passwords** | Refuse a password that appeared in data breaches (see [Breached-password check](#breached-password-check)) | ✅ Week 10 with Have I Been Pwned's [Pwned Passwords](https://haveibeenpwned.com/Passwords): sign-up and password reset |
| 🧾 **Invoices** | Bill someone for something | ⛔ Out of scope: ATS has no payments |
| 🤖 **AI** | For example, suggest a mentor or summarise a profile | ⛔ Not planned |

#### Mailing

A new account waits as `PENDING`. Without e-mail, the person only learns that it was approved by trying to log in. Since week 10 ATS sends its e-mails through the Mailtrap Email Sandbox API, a test inbox: Mailtrap catches every message and shows it in its web page, so nothing reaches a real address.

| When | E-mail to | What it says | Status |
|---|---|---|:---:|
| Someone signs up at `/register` | the new user | We received your sign-up; an admin will review it | ✅ |
| An admin approves or rejects an account in `/admin` | that user | Your account is active, you can log in now (or: it was not approved) | 🗓️ |
| An application changes status | the applicant | Your application to *posting title* is now *status* | 🗓️ |
| Someone asks for a new password at `/forgot-password` | that account (only if it exists) | Reset your password: a link to `/reset-password`, valid for 60 minutes | ✅ |
| The password is changed with that link | that account | Your password was changed; if it was not you, ask for a new link | ✅ |
| An admin presses **Send test e-mail** in `/admin` | the address in the form (default: the admin) | ATS mail test: if you can read it, mailing works | ✅ |

How the sign-up e-mail travels through the layers:

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant C as ApiRegistrationController
    participant S as RegistrationService
    participant M as RegistrationModel
    participant MS as MailService
    participant P as Mailtrap Sandbox API

    Client->>C: POST /api/register
    C->>S: register(body)
    S->>M: save user and alumni profile
    M-->>S: new rows
    S->>MS: send({to, subject, text})
    MS->>P: POST /api/send/:inboxId (JSON, Api-Token header)
    alt Mailtrap answers 200
        P-->>MS: {success: true, message_ids}
    else error status, network error or no answer in 5 s
        MS->>MS: write the failure to the terminal and logs/error.logs
    end
    S-->>C: user
    C-->>Client: 201 Created
```

**Try it.**

1. In Mailtrap, create an API token (Settings → API Tokens) and open your sandbox inbox; its id is the number in the address (`.../inboxes/<id>/messages`).
2. Put both in `.env` as `MAILTRAP_API_TOKEN` and `MAILTRAP_INBOX_ID` (see `.env.example`) and run `docker compose up --build`.
3. Sign up at `/register` with a synthetic address such as `test.student@example.com`. The terminal shows `"We received your sign-up" sent to the Mailtrap sandbox`, and the e-mail appears in the Mailtrap inbox.
4. Or, as an admin, open `/admin` and press **Send test e-mail** in the Mail test card. The card says whether Mailtrap accepted the e-mail, or why it was not sent (for example, mailing is off because `.env` has no token).

Rules for mailing:

- 📁 **Its own folder.** `MailService` in `backend/src/mail/` is the only code that knows the provider. Feature services call it; controllers and models never do. Changing the provider then changes one folder.
- ✅ **Database first.** An e-mail is sent only after the record is saved. If the mail service is down or slow, the sign-up still succeeds with `201`; the failure goes to `logs/error.logs`, and the request waits at most 5 seconds for Mailtrap.
- 🔑 **Settings in `.env`.** `MAILTRAP_API_TOKEN` and `MAILTRAP_INBOX_ID` come from `.env`; `.env.example` lists them empty, and the real values are never committed. Without them mailing is off: the sign-up works and the terminal says the e-mail was not sent.
- 🧪 **No real e-mail in development.** Locally the mails go to the Mailtrap Email Sandbox, a test inbox that catches every message, so nothing reaches a real address. Demo users stay synthetic.
- 📉 **Minimum data.** An e-mail holds no password and no more personal data than its message needs.
- 📦 **No new package.** `MailService` calls the Mailtrap API with Node's built-in `fetch`, the same way the browser calls our API.

#### Breached-password check

People reuse passwords, and billions of them have leaked from other sites. Attackers try those lists first. Since week 10, sign-up (`POST /api/register`) and password reset (`POST /api/auth/reset-password`) refuse a password that appears in Have I Been Pwned's Pwned Passwords list, with a `400`: *This password has appeared in data breaches 52,373,976 times. Choose another password.*

The password never leaves our server. `PwnedPasswordsService` (`backend/src/pwned-passwords/`) sends only the first 5 characters of the password's SHA-1 hash, gets back every leaked hash that starts with them (hundreds of lines) and looks for the rest of ours itself. The service cannot tell which password we checked. This is called k-anonymity.

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant S as RegistrationService
    participant PP as PwnedPasswordsService
    participant H as api.pwnedpasswords.com

    Client->>S: POST /api/register {password: "password", ...}
    S->>PP: timesSeen(password)
    PP->>PP: SHA-1 → 5BAA6 1E4C9B93F3F0682250B6CF8331B7EE68FD8
    PP->>H: GET /range/5BAA6
    H-->>PP: about 2,000 lines "hash rest:times seen"
    PP->>PP: find 1E4C9B93F3F0682250B6CF8331B7EE68FD8
    PP-->>S: 52373976
    S-->>Client: 400 "appeared in data breaches 52,373,976 times"
```

Rules for the check:

- 🔓 **Fail open.** If the service is down or answers after 3 seconds, the password is accepted, so an outside service never stops people from signing up. The terminal and `logs/error.logs` say the password was not checked.
- 🔑 **No account, no key.** The API is free. `PWNED_PASSWORDS_CHECK=false` in `.env` turns the check off, for example without internet.
- 🙈 **Padding.** The request asks for padded answers (`Add-Padding: true`), so even the size of the answer tells someone watching the network nothing.
- 📦 **No new package.** Node's built-in `crypto` makes the hash and `fetch` asks the service.

The Postman request `Registration / Register - breached password -> 400` shows it with the password `password`.

#### Public holidays

An event on a public holiday may find the campus closed or its audience away. Since the events step after week 10, the events pages mark such a day: a "Resmî tatil: Cumhuriyet Bayramı" badge in the list, a row on the event page, and a note under the date in the event form ("Bu tarih resmî tatil… Etkinliği yine de kaydedebilirsiniz"). It only informs; nothing is blocked.

| Request | Login | Answer |
|---|---|---|
| `GET /api/holidays/:year` | no | `200` with `{ year, available, holidays: [{ date, localName, name, tentative }] }`; `400` for a year outside 2000–2100 or not a number |

Rules for the holidays:

- 📁 **Its own folder.** `HolidaysService` (`backend/src/holidays/`) is the only code that knows Nager.Date (`date.nager.at/api/v3/PublicHolidays/<year>/TR`). The browser asks our API, never Nager.Date itself (`backend/public/holidays.js`).
- 🗂️ **Kept for 12 hours.** A year's list rarely changes, so it is kept in memory: the first request takes about 0.3 s, the next ones a few milliseconds.
- 🌙 **Estimated dates.** Religious holidays follow the moon; Nager.Date marks their dates as estimates, and the page adds "(tahmini tarih)".
- 🔓 **Fail open.** If Nager.Date cannot be reached within 3 seconds, the answer is `available: false` with no holidays, the terminal and `logs/error.logs` say so, and the events pages work as before. A failed answer is not kept, so the next request tries again.
- 🔑 **No account, no key, no new package.** `fetch` asks the service.

#### Bot check

Without a check, a script could open thousands of accounts at `/register` or fill the Mailtrap quota through `/forgot-password`. Since week 10 both forms show a Cloudflare Turnstile widget. Most people only see a tick; Cloudflare decides in the background whether the visitor is a human.

This service talks to both sides: the browser gets a one-time token from Cloudflare, and our server asks Cloudflare whether that token is real before the controller runs.

```mermaid
sequenceDiagram
    autonumber
    actor B as Browser
    participant CF as Cloudflare Turnstile
    participant G as TurnstileGuard
    participant C as ApiRegistrationController

    B->>B: GET /api/turnstile → { siteKey }
    B->>CF: widget with the site key
    CF-->>B: one-time token
    B->>G: POST /api/register, header X-Turnstile-Token
    G->>CF: siteverify(secret key, token)
    alt success: true
        CF-->>G: human
        G->>C: go on (Pwned Passwords, database, e-mail)
        C-->>B: 201 Created
    else success: false, or no token
        G-->>B: 400 "Complete the check that you are not a robot"
    end
```

Rules for the bot check:

- 🚧 **A guard, not the service.** `TurnstileGuard` (`backend/src/turnstile/`) is put on `POST /api/register` and `POST /api/auth/forgot-password` with `@UseGuards`. A failed check never reaches the service, the database or Mailtrap.
- 🔑 **Two keys.** The site key is public (`GET /api/turnstile` gives it to the page). The secret key stays in `.env` and only the server sends it to Cloudflare.
- 🧪 **Test keys by default.** `docker-compose.yml` uses Cloudflare's public test keys: the widget says "for testing only" and every check passes, so a fresh `docker compose up` works without an account. A live site puts its own keys from the Cloudflare dashboard in `.env`. Both keys empty turns the check off.
- 🔓 **Fail open.** If Cloudflare cannot be reached within 3 seconds the request goes on, and the terminal and `logs/error.logs` say the token was not checked. A missing or fake token is still a `400`.
- 🙈 **Minimum data.** The server sends Cloudflare only the secret key and the token, no IP address or form data. The widget itself runs in the browser, so Cloudflare sees the visitor's IP address there.
- 📮 **Postman.** Sign-up requests send `{{turnstileToken}}`, a dummy token the test keys accept. `Registration / Register - no Turnstile token -> 400` shows a request without one.

### From a page to a record

On `GET /users`, NestJS serves the shared workspace document. The browser then fetches `GET /api/users` to populate the list. Opening a direct link or reloading a detail page follows the same sequence.

```mermaid
flowchart LR
    P["/users · workspace.html"] -->|"JavaScript fetches /api/users"| AC["ApiUserController"]
    AC --> SV["UsersService"] --> MD["UserModel"] --> PR["PrismaService"] --> DB[("PostgreSQL")]
    AC -. "JSON records" .-> P
```

| Part | Responsibility | Source |
|---|---|---|
| Browser view | Render records and forms, send JSON, show the result or error | `backend/public/workspace.html` and its JavaScript |
| Controller | Route HTTP requests to the service and return the documented status and data | `backend/src/users/api-user.controller.ts` |
| Service | Validate input, check e-mail uniqueness, start users as `PENDING` and handle missing records | `backend/src/users/users.service.ts` |
| Model | Query and update the users table through Prisma | `backend/src/users/user.model.ts` |

The other three resources follow the same controller, service and model pattern. A record created through Postman is available on the next workspace read.

### A request, step by step

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant C as ApiUserController
    participant S as UsersService
    participant M as UserModel
    participant DB as PostgreSQL

    Client->>C: POST /api/users {email, role}
    C->>S: create(body)
    S->>S: validate (required, known fields, valid role)
    alt invalid input
        S-->>Client: 400 Bad Request
    end
    S->>M: findByEmail(email)
    M->>DB: SELECT ... FROM users WHERE email = ?
    DB-->>M: row or nothing
    alt e-mail already used
        S-->>Client: 409 Conflict
    end
    S->>M: create({email, role, status: PENDING})
    M->>DB: INSERT INTO users
    DB-->>M: new row
    M-->>S: User
    S-->>C: User
    C-->>Client: 201 Created
```

### Routes

The API feature prefixes are in `backend/src/app.routes.ts`. Users, announcements and job postings share the CRUD shape illustrated below. Browser page URLs load the workspace. All reads and changes to stored records use `/api`.

| Action | Browser page or control | JSON request |
|---|---|---|
| List | `/users` | `GET /api/users` → `200` |
| Create | `/users/create` form | `POST /api/users` → `201` |
| Read one | `/users/:id` | `GET /api/users/:id` → `200` |
| Replace | `/users/:id/edit` form | `PUT /api/users/:id` → `200` |
| Update some fields | User status control | `PATCH /api/users/:id` → `200` |
| Delete | Delete action on the record | `DELETE /api/users/:id` → `204` |

The API returns `400` for invalid input or non-numeric IDs, `409` for duplicate e-mail addresses and `404` for missing records. Forms show the validation feedback returned by the service.

Every `404` carries a reason, every `5xx` is hidden behind a safe message, and every failed request is logged: see [Errors and logging](#errors-and-logging).

### Auth

Since week 9, ATS knows who is using it. People sign up, an admin approves them, and then they log in. Every request then passes through one middleware that decides whether it may continue. What each role may do in detail (role checks on other routes and ownership) comes in a later week; see [Not yet](#not-yet).

**One request through the auth middleware.** `AuthMiddleware` runs on every request, right after the request logger. The rules it asks are in `backend/src/auth/access-rules.ts`.

```mermaid
flowchart LR
    R(["📨 Request"]) --> C["🍪 Read the ats_session cookie<br/>req.user = the user, or null"]
    C --> Q1{"Logged in?"}
    Q1 -- no --> P{"Public route?"}
    P -- yes --> OK["✅ Controller"]
    P -- "no, API" --> X1["🚫 401"]
    P -- "no, page" --> L["↪️ 303 to /login?next=…"]
    Q1 -- yes --> Q2{"ADMIN-only route?"}
    Q2 -- no --> OK
    Q2 -- "yes, and role is ADMIN" --> OK
    Q2 -- "yes, other role" --> X2["🚫 403"]
```

**Who can do what today.**

| | 👀 Visitor | 🧑‍🎓 Student | 👔 Alumni | 🏛️ Staff | 🛡️ Admin |
|---|:---:|:---:|:---:|:---:|:---:|
| Read announcements and job postings | ✓ | ✓ | ✓ | ✓ | ✓ |
| Sign up at `/register` | ✓ | | | | |
| Open users and job applications (personal data) | | ✓ | ✓ | ✓ | ✓ |
| Create, change or delete announcements and job postings | | ✓ | ✓ | ✓ | ✓ |
| Apply to a job posting | | ✓ | ✓ | | |
| My account at `/account` | | ✓ | ✓ | ✓ | ✓ |
| Create, change or delete users; approve accounts; `/admin` | | | | | ✓ |

Only `ACTIVE` accounts can log in. A new account starts as `PENDING` until an admin approves it.

**Routes.**

| Request | Login | Answer |
|---|---|---|
| `POST /api/register` | no | `201` with `{ user, alumniProfile }`; header `X-Turnstile-Token`; `400` failed bot check, invalid input or a breached password, `409` e-mail taken |
| `POST /api/auth/login` | no | `200` and the `ats_session` cookie; `401` wrong e-mail or password, `403` account not `ACTIVE` |
| `POST /api/auth/logout` | no | `204`; ends the session and clears the cookie |
| `POST /api/auth/forgot-password` | no | `200` with the same message for every valid e-mail; e-mails a reset link if the account exists; header `X-Turnstile-Token`; `400` failed bot check or invalid e-mail |
| `POST /api/auth/reset-password` | no | `204`; body `{ token, password }`; sets the new password and ends every session of the account; `400` invalid or expired token, a password outside 8–128 characters, or a breached password |
| `GET /api/auth/me` | no | `200` with `{ user, menu }`; `user` is `null` for a visitor |
| `GET /api/account` | yes | `200` with `{ user, alumniProfile, career, education, applications }` of the logged-in user |
| `POST /api/account/career-entries`, `PUT` · `DELETE …/:id` (and the same for `education-entries`) | yes, `ALUMNI` | `201` · `200` · `204` on the alumnus's own history; `403` for other roles, `404` for an entry that is not theirs |
| `GET /api/admin/summary` | `ADMIN` | `200` with counts and `stats` for the dashboard (see below); `403` for other roles |
| `POST /api/admin/mail-test` | `ADMIN` | `200` with `{ sent, to, message }`; body `{ to? }` (default: your own address); `400` invalid address, `403` for other roles |

**Try it.**

1. Copy `.env.example` to `.env` and set `ADMIN_EMAIL` and `ADMIN_PASSWORD`. On startup the backend creates that `ACTIVE` admin if the e-mail has no account yet.
2. Run `docker compose up --build` and sign up at `/register`. The new account is `PENDING`.
3. Log in at `/login` as the admin, open `/admin` and approve the account (or give it the `ADMIN` role).
4. Log out, log in with the new account and open `/account`. The menu now shows the links for its role.

In Postman, run `0 - Log in as admin` first; its `adminEmail` and `adminPassword` must match `.env`. The folder `Auth (login and logout)` covers registration, login, the menu, My account, `401` and `403`.

**Registration.** The `/register` page sends `POST /api/register`. A visitor joins as `STUDENT`, `ALUMNI` or `STAFF` (never `ADMIN`), chooses a password (8–128 characters, stored only as a scrypt hash) and must accept the privacy notice. A graduate also gives a full name, graduation year and an optional city, saved in `alumni_profiles` in the same transaction. Rules are in [DDD.md §4.10](DDD.md).

**Login and logout.** `POST /api/auth/login` checks the e-mail and password and sets the `ats_session` cookie (HttpOnly, SameSite=Lax, 7 days; also Secure when `APP_URL` starts with `https://`, as on the live site, so the browser sends it only over HTTPS). The `sessions` table keeps only a SHA-256 hash of the cookie token, so a copy of the database cannot be used to log in. Logout deletes the session on the server. No new package: hashing uses Node's built-in `crypto`. The header button switches between Log in and Log out. Rules are in [DDD.md §4.11](DDD.md).

**Auth middleware.** It puts the logged-in user on `req.user` for the controllers. Reading announcements and job postings stays public; every change, and every read of users and job applications, needs a login. After logging in, `/login?next=…` sends the user back to the page they asked for. Details in [DDD.md §4.12](DDD.md).

**Admin panel.** `/admin` opens with a dashboard (`GET /api/admin/summary`), then the accounts waiting for approval (Approve / Reject) and every user with a role and a status control (Save / Delete), plus links to manage announcements, job postings and applications, and a mail test (see [Mailing](#mailing)). Any other role sees "Only admins can open this page". An admin cannot change their own role, deactivate or delete their own account (`400`), so the panel never locks its last admin out. Details in [DDD.md §4.1 and §4.12](DDD.md).

**Admin dashboard.** The top of `/admin` follows the whole system at a glance. All of it comes from one request, `GET /api/admin/summary`, whose `stats` part is a handful of `COUNT` and `GROUP BY` queries run at the same time (`backend/src/admin/admin.model.ts`).

| Part | What it shows |
|---|---|
| Key figures | Users (and how many wait for approval), announcements (and how many in the last 30 days), upcoming events (of all events), open job postings (and how many are past their deadline), applications (and how many are not reviewed yet); each tile links to its page |
| Upcoming events | The next five events, each with a bar of registrations against its seats, the share and "Neredeyse dolu" (90 % or more) or "Dolu" written out, so the state never depends on colour alone; an event without a seat limit shows its registrations only |
| Announcements per month | The last six months in İstanbul time, a month with none included, as a bar per month with its count |
| Users by role and status | A statistical table: every role × status, with a total for each row and column |
| Applications by status | A bar per status with its count and its share of all applications |

The bars use one colour (the accent) with the number written at the end, so the table-like rows can be read without the bars.

**Menu by role.** `GET /api/auth/me` also returns `menu`, the header links for the role (`backend/src/auth/navigation.ts`). `backend/public/account.js` draws the header menu from it on the landing and the workspace. A visitor sees Home, Opportunities, Announcements, Events and About; every logged-in user also gets Workspace and Applications, a search button that finds alumni and a bell with the notifications, left of ☰ (the "Enter ATS Platform" buttons send a visitor to `/login`, then on to the workspace); an `ADMIN` also gets a separate Admin button with the number of accounts waiting for approval, and starts on `/admin` after login (the user list opens from the panel). The ☰ button at the far right opens one panel for the account and the settings: who is logged in, My account, Connections (with the requests waiting), the admin panel, language and theme, and Log out (Log in and Register for a visitor); below 1200px it also holds the menu links. The HTML holds the visitor's menu, so it works without JavaScript. Hiding a link does not protect a page: the middleware still decides. Details in [DDD.md §4.13](DDD.md). Buttons follow the same rules (`canChange` in `backend/public/workspace-ui.js`): a visitor sees no New, Edit or Delete buttons, only an `ADMIN` sees them for users, and the Users card on `/platform` is shown to admins only. Hiding a button is only a convenience; the API still checks every request.

**My account.** `/account` is each user's own page. `GET /api/account` has no id in the URL and always reads the logged-in user, so it never shows someone else's data. Every role sees its account details; an `ALUMNI` user's page opens with their name, class and current job, shows the connection requests waiting for an answer (Accept, Decline) and keeps their career and education as a timeline (Add, Edit, Delete; [DDD.md §4.18](DDD.md)); a side column sums up the account and the network (connected, waiting, sent); `ALUMNI` and `STUDENT` see their own job applications; `STAFF` get shortcuts to publish announcements and job postings; an `ADMIN` gets a shortcut to the admin panel. Details in [DDD.md §4.14](DDD.md).

**Where the code is.**

| Folder or file | What it does |
|---|---|
| `backend/src/registration/` | `POST /api/register`: the account and the alumni profile |
| `backend/src/auth/` | login, logout, `/me`, password hashing (`password.ts`), the cookie (`session-cookie.ts`), the middleware and its rules (`auth.middleware.ts`, `access-rules.ts`), the menu (`navigation.ts`), forgot my password (`password-reset.service.ts`, `password-reset.model.ts`) |
| `backend/src/account/` | `GET /api/account`: the logged-in user's own page |
| `backend/src/admin/` | `GET /api/admin/summary`: counts for the admin panel; `POST /api/admin/mail-test`: the mail test |
| `backend/src/database/admin-account.service.ts` | creates the first admin from `.env` on startup |
| `backend/public/account.js` | the header: menu by role and the Log in / Log out button |
| `backend/public/workspace-login.js`, `workspace-register.js`, `workspace-password.js`, `workspace-admin.js`, `workspace-account.js` | the login, sign-up, forgot and reset password, admin and My account pages |

#### Not yet

- [ ] Role checks on the other routes: today any logged-in user can create, change or delete announcements and job postings; only `STAFF` and `ADMIN` should.
- [ ] Ownership: a logged-in user can open every job application, and an application names its applicant in the body (`applicantId`) instead of taking `req.user`.
- [ ] No limit on login attempts or reset e-mails yet (rate limiting is not scheduled yet).

### Job postings and applications

Job postings belong to no user and have **direct** routes only. Users reach postings through job applications, which have two parents and are nested under both:

```mermaid
flowchart TB
    U["👤 /api/users/:userId"]
    JP["💼 /api/job-postings/:jobPostingId"]
    JA["📝 /api/job-applications/:id"]

    U -->|"GET .../job-applications"| JA
    JP -->|"GET · POST .../applications"| JA
    JA -->|"GET · PATCH · DELETE (direct)"| JA
```

| Direct (`/api/job-applications`) | Nested |
|---|---|
| `GET /api/job-applications`, `GET /api/job-applications/:id` → `200` | `GET /api/job-postings/:jobPostingId/applications` → `200` |
| `PATCH /api/job-applications/:id` (status, cover letter) → `200`; `DELETE` → `204` | `POST /api/job-postings/:jobPostingId/applications` → `201` |
| | `GET /api/users/:userId/job-applications` → `200` |

Applying (`POST`, body `{applicantId, coverLetter?}`) checks these rules in order:

```mermaid
flowchart LR
    P(["📝 POST .../applications"]) --> Q1{"Posting exists?"}
    Q1 -- no --> E1["404"]
    Q1 -- yes --> Q2{"Applicant exists?"}
    Q2 -- no --> E2["404"]
    Q2 -- yes --> Q3{"Role is ALUMNI<br/>or STUDENT?"}
    Q3 -- no --> E3["400"]
    Q3 -- yes --> Q4{"Deadline<br/>not passed?"}
    Q4 -- no --> E4["400"]
    Q4 -- yes --> Q5{"First application<br/>to this posting?"}
    Q5 -- no --> E5["409"]
    Q5 -- yes --> OK["✅ 201 · SUBMITTED"]
```

Pages: `/job-postings` (list, create, show, edit, delete), `/job-postings/:jobPostingId/applications` (one posting's applications and the apply form), `/job-applications` (all), `/job-applications/:id` (change the status or withdraw).

### Events

Events (meetups, career days, talks) were in the scope from week 1 and their tables from week 5, but no week's task asked for them. They are an own-initiative feature after week 10, built in small steps: first the events, then registrations.

| Request | Login | Answer |
|---|---|---|
| `GET /api/events` | no | `200`, all events, the soonest first; the page shows upcoming events first, then past ones, and the announcements page shows the next three beside the news |
| `GET /api/events/:id` | no | `200`; `404` unknown id |
| `POST /api/events` | yes | `201`; `title` and `startsAt` required; `400` invalid input or a start in the past |
| `PUT` / `PATCH /api/events/:id` | yes | `200`; a past event can be edited, but a changed `startsAt` must be in the future |
| `DELETE /api/events/:id` | yes | `204`; its registrations go with it |
| `GET /api/events/:eventId/registrations` | yes | `200`, who registered, the earliest first (the page shows it to `STAFF` and `ADMIN`) |
| `GET /api/events/:eventId/registrations/me` | yes | `200` with my registration; `404` when I am not registered |
| `POST /api/events/:eventId/registrations` | yes | `201`; no body: the user is the one logged in. `400` the event has started, `409` full or already registered |
| `DELETE /api/events/:eventId/registrations/me` | yes | `204`; only before the event starts; `404` when I am not registered |

`startsAt` is İstanbul time when it has no zone (`2027-03-15T14:00`, the form's date-time field) and is stored in UTC (`2027-03-15T11:00:00.000Z`). Türkiye stays on UTC+3 all year, so the conversion is always three hours. `capacity` empty or `null` means no seat limit. Every event also returns `registrationCount`, and its capacity cannot be lowered below it (`409`).

**The last seat.** Registering counts the seats and adds the row in one transaction that first locks the event's row (`SELECT … FOR UPDATE`, `event-registration.model.ts`). When two people ask for the last seat at the same moment, the second waits, counts again and gets `409` "full". A `UNIQUE (event_id, user_id)` constraint stops a double registration the same way.

Like announcements and job postings, any logged-in user can change events until the role checks arrive. Rules are in [DDD.md §4.6](DDD.md).

### Alumni directory

The directory is how students, alumni and staff find each other: a student looks for graduates who work in a field, an alumnus finds classmates. It was in the scope from week 1 (the original week 7 plan) but no week's task asked for it; it is an own-initiative feature after week 11.

| Request | Login | Answer |
|---|---|---|
| `GET /api/directory` | yes | `200`, every approved (`ACTIVE`) alumnus, the newest graduates first, then by name |
| `GET /api/directory?q=mühendis yazılım` | yes | `200`, alumni for whom every word appears in the name, city, a company, position, institution or degree (case ignored, `İ`/`i` too; up to five words) |
| `GET /api/directory?q=…&limit=6` | yes | `200`, at most that many (1 to 50); the header search asks for six suggestions |
| `GET /api/directory/:id` | yes | `200`, one alumnus (the `id` from the search) with every job in `career`; `404` unknown or not approved |
| `GET /api/directory?year=2017` | yes | `200`, one graduation year; `q` and `year` can be combined |
| bad search | yes | `400` when `q` is longer than 100 characters or given twice, `year` is not a graduation year (1950 to this year) or `limit` is out of range |

Each entry is `{ id, fullName, graduationYear, city, currentJob, education }`: `currentJob` is the career entry with no end date (or `null`) and `education` lists the degrees; alumni keep both on My account. **No e-mail address**, and no other account field: alumni cannot yet choose who sees what (see [Security and privacy](#8-security-and-privacy)), so contact details stay private. Only alumni are listed, because only they have a profile; students and staff have no name in the database.

**Finding someone.** After login every page, the landing included, has a search button left of ☰ (`backend/public/people-search.js`; `/` opens it too). Suggestions appear while you type: after a 200 ms pause it asks for six matches, and an older answer that arrives late is dropped (`AbortController`). ↑ ↓ choose a suggestion, Enter opens that alumnus's page (`/directory/:id`, every job and degree) or, with none chosen, every result on `/directory?q=…`; Esc closes the box. It follows the WAI-ARIA combobox pattern, so a screen reader hears the number of suggestions. `/directory` also updates its results as you type and keeps the address in step, so a search can be bookmarked or undone with Back; without JavaScript its form still works as a plain `GET`. Rules are in [DDD.md §4.17](DDD.md).

### Connection requests

Finding an alumnus is half of it; the other half is getting in touch. On an alumnus's page (`/directory/:id`) anyone logged in can send a request to connect, with an optional note. The alumnus sees it on **Connections** (`/connections`, in the ☰ panel with the number waiting, and as a notification on the bell) and accepts or declines it. Once accepted, both see each other's e-mail address, which is how contact details leave the directory. Own initiative, table `connection_requests` (migration `20261220124038_add_connection_requests`).

| Request | Who | Answer |
|---|---|---|
| `GET /api/connections` | any login | `200`, my requests, sent and received (`direction`), newest first |
| `POST /api/connections` `{ "profileId": 3, "message": "…" }` | any login | `201`; `400` a bad body or my own profile; `404` no approved alumnus; `409` a request between us already exists, either way round |
| `PATCH /api/connections/:id` `{ "status": "ACCEPTED" }` or `"DECLINED"` | the alumnus asked | `200`; `409` already answered |
| `DELETE /api/connections/:id` | the sender while pending; either side once accepted | `204`; `409` for a declined request (it stays, so it cannot be sent again) |

A request that is not yours answers `404`, like one that does not exist. The receiver sees the sender's e-mail (they chose to get in touch); the sender sees the alumnus's only after they accept. Rules are in [DDD.md §4.19](DDD.md); the Postman folder "Connection requests" runs the whole exchange with a synthetic alumnus.

### Notifications

The bell between the search button and ☰ (`backend/public/notifications.js`) lists what happened for you: a request to connect (until you answer it), the answer to a request you sent, a change in one of your job applications, new announcements, and a reminder for an event you registered for in the coming week; an admin also sees how many accounts wait for approval. The bell shows how many are new since you last opened it; opening it marks them as seen. Each one links to the page it is about.

| Request | Login | Answer |
|---|---|---|
| `GET /api/notifications` | yes | `200`, at most 20, newest first, each `{ kind, time, href, action, … }`; `401` without a login |

There is no notifications table: each notification is read from the row it is about (a request, an application, an announcement), so nothing has to be written or cleaned up. Which ones you have seen is kept in your browser (`localStorage`), not on the server, so a new device shows them as new again. Rules are in [DDD.md §4.20](DDD.md).

### Errors and logging

Four small pieces in `backend/src/common/` (plus the `/404` page) make every request leave a trace and every error leave in one shape (week 7):

| Piece | File | What it does |
|---|---|---|
| 📝 **Request logger** (middleware) | `logger.middleware.ts` | One terminal line per request, written when the response ends: `10:20:30 POST /api/users 201 18 ms` (time, method, route, status, duration). Read it with `docker compose logs -f backend` |
| 🔐 **Auth middleware** | `auth/auth.middleware.ts` | Reads the login cookie on every request, sets `req.user`, answers `401` (API) or redirects to `/login` (pages) when a route needs a login, and `403` when an API route is for admins only. The rules are in `auth/access-rules.ts` |
| 🔎 **404 Guardian** (filter) | `not-found.filter.ts` | Every `404` has a reason. The API and curl get JSON `{statusCode, error, message, path}`; a browser is redirected, see below |
| 🛡️ **5xx Guardian** (filter) | `server-error.filter.ts` | A bug or a database failure is written in full on the terminal, while the client gets only a fixed message, so no SQL, table name or file path leaks. A browser gets a "Something went wrong" page |
| 🗂️ **Error log file** | `error-log.ts` | Every failed request (status `400` and above) is added to `logs/error.logs` |

```
GET /api/users/999999  → 404  {"message": "User 999999 not found", "path": "/api/users/999999", ...}
GET /api/nope          → 404  {"message": "No route matches GET /api/nope", ...}
GET /api/users (db down) → 500  {"message": "Something went wrong on our side. Please try again later.", ...}
```

**Why filters and not middleware?** A middleware runs *before* the router, so it cannot see a `404` or an error that comes later. Nest catches those with an exception filter. The two Guardians are registered in `app.module.ts`; the general one (all errors) first, the specific one (404) after it, because Nest asks the filter registered last first.

**The generic 404 page.** A browser request for an unknown web URL receives a `303` redirect to `/404?from=<path>`, which responds with HTTP `404`. A recognized detail URL such as `/users/999999` first loads the workspace shell with `200`. If the subsequent record request returns JSON `404`, the workspace opens the same error page. API clients receive the JSON error and its original status.

**The error log.** One line per failed request, with the reason: `2026-11-11T08:10:57.127Z GET /api/users/999999 404 8 ms  User 999999 not found`. A `5xx` adds its stack under the line; a redirect to `/404` shows as a `303` line. Successful requests are only printed on the terminal. In Docker the file appears on your computer as `backend/logs/error.logs` (a bind mount in `docker-compose.yml`); the folder is git-ignored.

> [!NOTE]
> The `/health` alias is added straight to Express in `main.ts`, so the logger does not see it. Log times are UTC, because the container has no `TZ` set.

### Saving a workspace form

```mermaid
flowchart LR
    F["User submits an edit"] --> J["Workspace JavaScript reads the form"]
    J -->|"JSON request to /api/users/:id"| API["NestJS API"]
    API -->|"Successful response"| OK["View the saved record"]
    API -->|"Validation or conflict"| ERR["Show the error on the form"]
```

### Folders

```
alumni/
├── docker-compose.yml          db + backend
├── .env.example                optional overrides
├── DDD.md                      data design: entities, tables, constraints
├── BRAND.md                    brand: name, audience, voice, logo, colour meaning
├── DESIGN.md                   design system: tokens, type, components, layout and historical references
├── TODO.md                     tasks given in class, week by week
├── backend/
│   ├── prisma/                 schema.prisma, migrations/, seed.ts (manual demo-data command)
│   ├── prisma.config.ts        Prisma settings: schema path and database URL
│   ├── public/                 landing and workspace HTML, browser CSS/JS, media, fonts, GSAP
│   ├── logs/                   error.logs, written by the app (git-ignored, created on the first error)
│   └── src/
│       ├── main.ts             bootstrap: static assets, Swagger, port
│       ├── app.controller.ts   landing, workspace page routes, /404 and week 2 demos
│       ├── app.routes.ts       JSON API feature prefixes
│       ├── common/             shared HTTP helpers, request logger, error log and exception filters
│       ├── prisma/             PrismaService: the one database connection the models share
│       ├── database/           startup seed: demo data on first run (empty DB), factories
│       ├── users/              ┐
│       ├── announcements/      │ one folder per feature:
│       ├── job-postings/       │ model, service, controllers, modules
│       ├── job-applications/   ┘
│       ├── events/             events: model, service, controller (own initiative after week 10)
│       ├── event-registrations/ registering for an event: GET · POST /api/events/:eventId/registrations, …/me
│       ├── registration/       POST /api/register: user and alumni profile in one step
│       ├── auth/               POST /api/auth/login and /logout, GET /api/auth/me: password hashing, sessions, menu by role
│       ├── account/            GET /api/account: the logged-in user's own page (any login)
│       ├── alumni-history/     an alumnus's own career and education history under /api/account (own initiative)
│       ├── directory/          GET /api/directory and /:id: search approved alumni (any login, own initiative)
│       ├── connections/        /api/connections: requests to connect with an alumnus (any login, own initiative)
│       ├── notifications/      GET /api/notifications: made from existing rows, no table (any login, own initiative)
│       ├── admin/              GET /api/admin/summary: counts for the admin panel (ADMIN only)
│       ├── mail/               MailService: sends e-mail through the Mailtrap Email Sandbox (an outside service)
│       ├── pwned-passwords/    PwnedPasswordsService: the breached-password check (an outside service)
│       ├── turnstile/          TurnstileService and TurnstileGuard: the bot check (an outside service); GET /api/turnstile
│       ├── holidays/           HolidaysService: Turkish public holidays from Nager.Date (an outside service); GET /api/holidays/:year
│       └── health/             GET /api/health: 200 when the database answers, else 503
└── postman/                    request collection, including error cases
```

### Known gaps

- [ ] Validation is hand-written in each service; `class-validator` DTOs will replace it.
- [ ] Database errors other than "not found" (for example two requests creating a user with the same e-mail at the same moment) still end as `500` instead of a fitting `409`; the 5xx Guardian hides the details from the client. Registration and event registrations already turn this case into `409`. The `400` answers do not share one format yet.
- [ ] In the Postman collection, announcements, job postings and job applications are covered by their error cases (`400`, `404`, `409`) with only the setup and cleanup requests around them; users, registration, login, events, holidays and the admin panel also have their normal requests.
- [ ] `AppController` still holds the week 2 demo routes (`/hello`, `/sum/...`) as course examples.

---

## 5. Data model

All twelve tables exist in the database (created by the migrations) and are used by the code (`sessions` and `password_resets` for login are not drawn below). Columns, enums and delete rules are in **[DDD.md](DDD.md)**.

```mermaid
erDiagram
    USER ||--o| ALUMNI_PROFILE : "has"
    ALUMNI_PROFILE ||--o{ CAREER_ENTRY : "lists"
    ALUMNI_PROFILE ||--o{ EDUCATION_ENTRY : "lists"
    USER ||--o{ EVENT_REGISTRATION : "makes"
    EVENT ||--o{ EVENT_REGISTRATION : "has"
    USER ||--o{ JOB_APPLICATION : "submits"
    JOB_POSTING ||--o{ JOB_APPLICATION : "receives"
    USER ||--o{ CONNECTION_REQUEST : "sends / receives"

    USER {
        int id PK
        string email UK "lower-case"
        enum role "ADMIN STAFF ALUMNI STUDENT"
        enum status "PENDING on create"
        timestamptz created_at
    }
    ANNOUNCEMENT {
        int id PK
        varchar title "max 120"
        varchar content "max 2000"
        timestamptz created_at
        timestamptz updated_at
    }
    JOB_POSTING {
        int id PK
        varchar title "max 120"
        string company
        string location "city, optional"
        enum work_type "ONSITE HYBRID REMOTE"
        enum employment_type
        string description "optional"
        string apply_url "optional"
        date deadline "optional"
    }
    JOB_APPLICATION {
        int id PK
        int job_posting_id FK
        int applicant_id FK
        string cover_letter "optional"
        enum status "SUBMITTED on create"
    }
    ALUMNI_PROFILE {
        int id PK
        int user_id FK, UK
        string full_name
        int graduation_year
        string city "optional"
    }
    CAREER_ENTRY {
        int id PK
        int alumni_profile_id FK
        string company
        string position
        date start_date
        date end_date "empty = current job"
    }
    EDUCATION_ENTRY {
        int id PK
        int alumni_profile_id FK
        string institution
        string degree
        int graduation_year
    }
    EVENT {
        int id PK
        string title
        timestamptz starts_at
        string location "optional"
        int capacity "empty = no limit"
    }
    EVENT_REGISTRATION {
        int id PK
        int event_id FK
        int user_id FK
        timestamptz created_at
    }
    CONNECTION_REQUEST {
        int id PK
        int sender_id FK "any role"
        int receiver_id FK "an alumnus"
        enum status "PENDING ACCEPTED DECLINED"
        string message "optional, max 300"
        timestamptz responded_at "optional"
    }
```

| | In code |
|---|---|
| Tables | `users`, `announcements`, `job_postings`, `job_applications`, `events`, `event_registrations`, `sessions`, `password_resets`, `alumni_profiles` (created at registration), `career_entries` and `education_entries` (My account), `connection_requests` |

> [!NOTE]
> Unique pairs: a user applies **once per posting** (`job_posting_id`, `applicant_id`) registers **once per event** (`event_id`, `user_id`) and sends **one connection request per alumnus** (`sender_id`, `receiver_id`). Deleting a parent row deletes its children (`ON DELETE CASCADE`).

---

## 6. Roadmap

```mermaid
flowchart LR
    W1["01<br/>Inception"]:::done --> W2["02<br/>Routing"]:::done --> W3["03<br/>CRUD"]:::done --> W4["04<br/>MVC"]:::done --> W5["05<br/>ORM"]:::done --> W6["06<br/>DB integration"]:::done --> W7["07<br/>Errors & logs"]:::done
    W7 --> W8["08<br/>⭐ MIDTERM<br/>Web design"]:::done --> W9["09<br/>Middleware"]:::done --> W10["10<br/>Outside services"]:::done --> W11["11<br/>Deployment"]:::done --> W12["12<br/>Services"]:::todo --> W13["13<br/>CI/CD"]:::todo --> W14["14<br/>⭐ FINAL"]:::exam

    classDef done fill:#2da44e,color:#fff,stroke:#1a7f37
    classDef todo fill:#f6f8fa,color:#57606a,stroke:#d0d7de
    classDef exam fill:#bf8700,color:#fff,stroke:#9a6700
```

| Week | Topic | What ATS gets | Status |
|:---:|---|---|:---:|
| 01 | Project inception | Public repo, README, stack decisions | ✅ |
| 02 | Routing | NestJS project, demo and health routes, `docker compose up` | ✅ |
| 03 | HTTP methods and CRUD | Users CRUD with correct verbs, status codes and validation; Swagger; Postman | ✅ |
| 04 | MVC | Model, service and controller split; web pages and JSON API share one service | ✅ |
| 05 | Database and ORM | `DDD.md`, Prisma schema and first migration, persistent volume, seed data; users and announcements on PostgreSQL | ✅ |
| 06 | Database integration | Job postings and job applications: migrations, models, direct and nested routes, seed | ✅ |
| 07 | Errors and logging | Postman error cases for every feature, optional job-posting fields, request logger, 404 and 5xx Guardians, generic `/404` page, `logs/error.logs` | ✅ |
| 08 | **Midterm** · Web design | Brand and design documents and the Gate-A home-page study | ✅ |
| 09 | Middleware | Users and roles in `DDD.md`, registration, login and logout, auth middleware, admin panel, menu by role, user-specific pages and the README auth section (given in class). Request ids, security headers, rate limiting and one error format for the `400`s were not given in class and stay open | ✅ |
| 10 | Outside services | Layers and outside services in this README; Mailtrap e-mail (sign-up, password reset, the admin's mail test); Have I Been Pwned breached-password check; Cloudflare Turnstile bot check as an extra (given in class). The React front end planned for this week was not given in class and stays open | ✅ |
| 11 | Deployment | The live site at https://alumni-o7cj.onrender.com: the backend on a free Render web service from `backend/Dockerfile`, PostgreSQL on Neon, `render.yaml`, health check on `/api/health` (given in class), then a CI gate in GitHub Actions that Render waits for, a health check that answers `503` without the database, and the [Live](#live) section. The role and ownership checks planned for this week were not given in class and stay open | 🚧 |
| 12 | Service layers | Mentorship, connections, notifications, reports | 🗓️ |
| 13 | CI/CD | GitHub Actions, backups (the live site came in week 11) | 🗓️ |
| 14 | **Final** | A stranger can run and understand the system from this README | 🗓️ |

✅ done · 🚧 in progress · 🗓️ planned. After the midterm, the Beyond the Years landing and API-backed JavaScript workspace replaced the earlier interface. The React front end planned for week 10 and the role and ownership checks planned for week 11 were not given in class; they stay open, in a week still to be set. Homework 1 (announcements) and homework 2 (job postings and applications UI) are done too. Career and education history, events and the directory search (the original week 7 plan) were not part of the week 7 tasks given in class. Events, the directory search, career and education history and connection requests were added as own-initiative features (see [Events](#events), [Alumni directory](#alumni-directory) and [Connection requests](#connection-requests)). The tasks given in class each week are tracked in [`TODO.md`](TODO.md).

---

## 7. Working with an AI assistant

I use **Claude Code and Codex**. The student owns the intent, architecture and explanation of the code. Their working rules are in [`CLAUDE.md`](CLAUDE.md) and [`AGENTS.md`](AGENTS.md). Both follow the implemented architecture in this README.

```mermaid
flowchart LR
    A["1️⃣ Decide what<br/>the change does"] --> B["2️⃣ Prompt<br/>coding assistant"] --> C{"3️⃣ Can I explain<br/>every line of the diff?"}
    C -- "no" --> B
    C -- "yes" --> D["4️⃣ Test the route<br/>Postman / curl"] --> E["5️⃣ Small commit"]
```

- No secrets or real personal data go into prompts.
- Commits are small and made when the work is done, never a bulk import of generated code.

---

## 8. Security and privacy

*(Login, sessions and the admin role check exist since week 9, see [Auth](#auth); the rest is planned for a later week.)*

**Deny by default.** Every route will check:

```mermaid
flowchart LR
    R(["📨 Request"]) --> Q1{"Signed in?"}
    Q1 -- no --> X1["🚫 401"]
    Q1 -- yes --> Q2{"Right role?"}
    Q2 -- no --> X2["🚫 403"]
    Q2 -- yes --> Q3{"Owner of<br/>this record?"}
    Q3 -- no --> X3["🚫 403"]
    Q3 -- yes --> OK["✅ Allowed"]
```

| Area | Rule |
|---|---|
| 👁️ **Per-field visibility** | Alumni choose who sees each field: only themselves, their connections, or all signed-in users |
| 🔑 **Passwords** | Hashed with scrypt (Node `crypto`); sessions in an `HttpOnly` cookie, revocable on the server |
| 📉 **Minimum data (KVKK)** | No national ID, birth date, grades or home address. Location is city level only. Reports hide groups smaller than five |
| 🧯 **Errors and logs** | A `5xx` never shows SQL, table names or file paths to the client; the details go only to the terminal and `logs/error.logs`. That file can hold e-mail addresses (from messages like "a user with this e-mail already exists"), so it is git-ignored and holds synthetic data only |
| 🧪 **No real data yet** | Since week 9 changes and personal data need a login, but only the admin routes check the role, so demo data stays synthetic and `.env` is never committed. The local database port is bound to `127.0.0.1` only; the live database on Neon is reached only with the secret `DATABASE_URL` set on Render |

---

## 9. Conventions

| | |
|---|---|
| 💬 **Commits** | Small and frequent, Conventional Commits with the module as scope, e.g. `feat(users): add PATCH /api/users/:id` |
| 🟢 **`main` always runs** | A week never ends with a broken `docker compose up` |
| 🧑‍💻 **Code** | Strict TypeScript, English identifiers, one folder per feature |
| 🧬 **Migrations** | Never edited once committed; `schema.prisma` and `DDD.md` change in the same commit |
| 📝 **Docs** | A commit that changes behaviour updates this README in the same commit |

---

## 10. Limitations

- The instructor's core requirements are merged into the scope as they are announced in class.
- Until the role checks arrive, the applicant is chosen in the request body.
- The English/Turkish language switch translates the interface only (`backend/public/i18n.js`). Records stay in the language they were written in, so the synthetic demo data, made in Turkish by the seed, still reads Turkish on the English interface.
- No connection to the university's real student systems or single sign-on.
- A student project, not an official Istanbul University system; uses no university data.

---

## 11. Credits and license

- **Current UI:** Beyond the Years, with Instrument Serif, Inter and locally bundled GSAP. See [DESIGN.md](DESIGN.md).
- **Photographs:** the İstanbul University campus, from Wikimedia Commons (CC BY and CC BY-SA, cropped and warm-toned for this site). Authors and licences are on the About page and in [`backend/public/media/CREDITS.md`](backend/public/media/CREDITS.md).
- **Earlier UI references:** made in the Web Design course with Figma Make: [AlumniTrackingSystem](https://github.com/gulnihalarikaymak/AlumniTrackingSystem), prototype at [ats.figma.site](https://ats.figma.site/).
- **Open source:** NestJS, Prisma and PostgreSQL, each under its own license.
- **License:** [MIT](LICENSE) for the code; the photographs keep their own licences (see above).

<div align="center">

---

Made with ☕ at Istanbul University · MIS

</div>
