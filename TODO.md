# TODO

Tasks given in class, week by week. A task is ticked (`[x]`) in the same commit that finishes it.
When every task of a week is ticked, the week is marked ✅ in the [README roadmap](README.md#6-roadmap).

## Week 01 — Project inception ✅
- [x] Public repository named `alumni`
- [x] README: what the system is, stack, how it runs
- [x] Back-end language and database chosen, with a reason and one weakness

## Week 02 — Routing ✅
- [x] NestJS project scaffold and `docker compose up` for `db` + `backend`
- [x] Demo routes: `/`, `/hello`, `/hello/:name`, `/sum/:a/:b`, `/about`
- [x] Health route: `GET /api/health`

## Week 03 — HTTP methods and CRUD ✅
- [x] Users CRUD: `GET`, `POST`, `PUT`, `PATCH`, `DELETE` on `/api/users`
- [x] Correct status codes and error cases (`400`, `404`, `409`)
- [x] Swagger docs at `/api/swagger`
- [x] Postman collection

## Week 04 — MVC ✅
- [x] `UserModel` with in-memory CRUD functions
- [x] Service / controller split; web pages and JSON API share one service
- [x] Route map in `app.routes.ts`
- [x] Handlebars views for the user pages

## Week 05 — Database and ORM ✅
- [x] The forgetting test: create a user in Postman, run `docker compose down` then `up`, check if the user is still there
- [x] Data design documentation: collect the schema and tables in `DDD.md` and link it from the README
- [x] Update `docker-compose.yml` so the database data persists (named volume `alumni-db-data`)
- [x] Environment variables: `.env` is git-ignored, `.env.example` lists every variable with its default
- [x] Migration: Prisma schema for every table in `DDD.md` and the first migration, applied when the backend starts
- [x] Factory and seed: factories for every table and `npx prisma db seed` that adds synthetic demo data
- [x] CRUD on the database: users and announcements models use Prisma (PostgreSQL) instead of in-memory arrays

## Week 06 — Database integration ✅
- [x] Update `DDD.md`: add the job postings table (`job_postings`)
- [x] Migration: add `job_postings` to the Prisma schema and create its migration
- [x] `JobPostingModel` with Prisma CRUD
- [x] Define direct (`/api/job-postings/:id`) and nested (`/api/users/:userId/job-postings`) routes
  (the nested route was removed with the `users` → `job_postings` relation, see the last task)
- [x] Repeat steps 1–4 for job applications (`job_applications`):
  - [x] Update `DDD.md`: add the job applications table
  - [x] Migration: add `job_applications` to the Prisma schema and create its migration
  - [x] `JobApplicationModel` with Prisma CRUD and its relationships
  - [x] Define direct (`/api/job-applications/:id`) and nested routes (under a posting and under a user)
- [x] Seed the job postings table: `jobPostingFactory` and job postings in `npx prisma db seed`
- [x] Remove the `users` → `job_postings` relation; users reach postings only through `job_applications`

## Week 07 — Errors and logging ✅
- [x] Try invalid requests on Postman: error-case requests for announcements, job postings and job applications
- [x] Update `DDD.md` with the JobPosting rules: title required (max 120 characters), company required, city and description optional
- [x] Logger middleware: write one log line per request on the terminal, e.g. `10:20:30 POST /user 201 18 ms` (time, method, route, status, duration)
- [x] 404 Guardian: return every 404 error with a reason (JSON for the API, a "Page not found" page for browsers)
- [x] 5xx Guardian: catch every server error, log the details on the terminal and return a safe message (JSON for the API, a "Something went wrong" page for browsers)
- [x] Logs -> `logs/error.logs`: write every error response (4xx and 5xx) to this file, with the reason and, for a 5xx, the stack
- [x] Define a generic 404 page (`/404`) and redirect invalid web requests to it (unknown URL, missing record, bad id)
- [x] Update `README.md` and the other `.md` files with today's work

## Week 08 — Web design ✅
- [x] Create a temporary branch and design the home page on it
  (branch `temp/home-design`, pushed for review and never merged; the design comes from Figma "Home · Notion-style")
- [x] Return to the `main` branch
- [x] Create `BRAND.md` and link it from the README
- [x] Create `DESIGN.md` from a reference on styles.refero.design or github.com/VoltAgent/awesome-design-md
  (first based on the Notion entry of awesome-design-md; replaced by the "Gate-A" concept: Apollo and basement.studio from styles.refero.design)
- [x] Check that the README links to both `BRAND.md` and `DESIGN.md`
- [x] Deliver the week 8 home-page design prototype (Gate-A).
  The assignment called for redesigning the web pages one at a time. The
  midterm deliverable was the home-page study. Later work introduced the
  Beyond the Years landing and a JavaScript workspace using the JSON API.
  The React assignment remains on the week 10 roadmap.

## Week 09 — Middleware ✅
- [x] Update `DDD.md` for users and their roles in the system
- [x] Register page and functionality: `/register` page in the Beyond the Years style and
  `POST /api/register` (role, e-mail, privacy notice; a graduate also gives name, graduation year and city)
- [x] Login and logout: `/login` page, `POST /api/auth/login` and `/logout`, `GET /api/auth/me`; passwords
  (scrypt hash) and a `sessions` table; the header button switches between Log in and Log out
- [x] Auth middleware: reads the login cookie on every request (`req.user`); changes and personal data
  (users, applications) need a login (`401` or redirect to `/login`); first admin account from `.env`
- [x] Admin page: `/admin` panel (counts, approve or reject accounts, change roles and status, delete users,
  links to manage content); only `ADMIN` may change users (`403`); an admin cannot lock themselves out
  - [x] Assign the ADMIN role to my own account in the panel
  - [x] Open the panel with my own account and change data there
- [x] Dynamic navigation: menu items by user role (`menu` in `GET /api/auth/me`, drawn by the header on
  the landing and the workspace); a visitor sees the public pages, a logged-in user also Applications,
  an `ADMIN` also Users and Admin
- [x] User-specific pages: `/account` ("My account") and `GET /api/account` show the logged-in user's own data
  by role (account details; alumni profile for `ALUMNI`; own applications for `ALUMNI` and `STUDENT`;
  shortcuts for `STAFF` and `ADMIN`)
- [x] Add an auth section to `README.md`: request flow through the auth middleware, who can do what by role,
  auth routes, how to try it, where the code is and what comes in week 11

## Week 10 — Layers and outside services ✅
- [x] Update `README.md`: describe the layers of the server, and the outside services it talks to,
  starting with mailing
- [x] Register at mailtrap.io (a test inbox for development e-mail)
- [x] Integrate Mailtrap: `MailService` (`backend/src/mail/`) sends the "we received your sign-up" e-mail
  after `POST /api/register` through the Mailtrap Email Sandbox API; settings in `.env`
- [x] Mail test in the admin panel: a Mail test card in `/admin` and `POST /api/admin/mail-test` (ADMIN only)
  send one e-mail through Mailtrap and show whether it was sent, or why not
- [x] Apply mail sending to:
  - [x] Register: the "we received your sign-up" e-mail (done with the Mailtrap integration)
  - [x] Reset password: `/forgot-password` e-mails a one-hour link (`password_resets` table, token stored as a hash),
    `/reset-password` sets the new password, ends every session and e-mails "your password was changed"
- [x] Pick another service to integrate: Have I Been Pwned's Pwned Passwords (`backend/src/pwned-passwords/`);
  sign-up and password reset refuse a password that appeared in data breaches, sending only 5 characters of its hash
- [x] Extra service: Cloudflare Turnstile bot check on `/register` and `/forgot-password` (`backend/src/turnstile/`,
  `TurnstileGuard`); Cloudflare's test keys by default, real keys in `.env`

## Week 11 — Deployment 🚧
Free path from class: Render.com instead of a paid server (Hetzner/DigitalOcean + Coolify). ATS uses PostgreSQL,
so the database is a free Neon PostgreSQL instead of TiDB Cloud (that one is for MySQL).
- [x] `docker-compose.yml` → `render.yaml`: a Render Blueprint that builds the backend from `backend/Dockerfile`,
  checks `/api/health` and takes `DATABASE_URL` and the admin account as secret values
- [x] Update `README.md`: how to deploy on Render with Neon
- [x] Create the free PostgreSQL database on neon.tech (Frankfurt)
- [x] Deploy on Render (a free web service with the settings of `render.yaml`) and set the environment values
- [x] Check the live site from outside my own computer: `/api/health` returns 200, the pages, login and a form work
- [x] Replace the example admin account on the live site with my own (`admin@example.com` deleted)
- [x] Submit the public URL in Classroom ("Live System URL"): https://alumni-o7cj.onrender.com
- [x] Server-ready container: listen on `0.0.0.0:$PORT` (`main.ts`), migrations and the admin account at start,
  `/api/health` answers `503` when the database does not answer, LF line endings (`.gitattributes`), one `Dockerfile`
- [x] CI gate: `.github/workflows/ci.yml` builds the image, starts it against a test PostgreSQL, waits for
  `/api/health` and runs smoke tests
- [x] Blueprint: `render.yaml` deploys only after CI passes (`autoDeployTrigger: checksPass`), secrets as `sync: false`
- [ ] Choose "After CI Checks Pass" under Render → Settings → Build & Deploy → Auto-Deploy (the service was made by hand)
- [ ] Gate check: push a commit that breaks the check, see CI red and no deploy, then revert and see it deploy
- [x] `README.md`: a `## Live` section with the URL, the CI badge and free-tier notes
- Extra, not given in class: the week 10 outside services on the live site
  - [x] Real Cloudflare Turnstile keys (a widget for `alumni-o7cj.onrender.com`; keys set on Render): a request
    without a token gets `400`
  - [x] Mailtrap on the live site (`MAILTRAP_API_TOKEN` and `MAILTRAP_INBOX_ID` set on Render): the Mail test card
    in `/admin` sends an e-mail to the sandbox inbox

## Own initiative — Events ✅
Not given in class: events were in the scope since week 1 and their tables since week 5. Built in small steps.
- [x] Events: `/api/events` CRUD and the `/events` pages (list, detail, create, edit, delete); menu link
- [x] Event registrations: a "Register" button, one registration per user, capacity and past-event rules
- [x] Nager.Date: warn when an event falls on a Turkish public holiday (`backend/src/holidays/`, `GET /api/holidays/:year`;
  a badge in the list, a row on the event page, a note in the event form)
- [x] Show upcoming events next to the announcements
- [x] Admin dashboard: key figures, upcoming events' registrations against their seats, announcements per month,
  users by role and status, applications by status (`GET /api/admin/summary` returns `stats`)
- [x] A more polished look for events (date tiles, countdown) and announcements (lead story, article page)

## Homework 1 — Announcements (no database) ✅
- [x] Create the Announcement model
- [x] Create 2 controllers (web pages + JSON API)
- [x] Create routes for both controllers
- [x] Create an interface to manage announcements

## Homework 2 — Job postings and applications UI ✅
- [x] Prepare a basic UI for job postings and applications, in the style of the existing pages

## Repository maintenance after week 08

These owner-requested improvements maintain the topics already implemented in weeks 2–8.

- [x] Fix host-port configuration and document one full-stack startup workflow.
- [x] Align the design, architecture and task documentation for the Beyond the Years delivery.
- [x] Place active public assets in `backend/public/`.
- [x] Install Docker dependencies from the lockfile with `npm ci`.
- [x] Document and verify basic navigation, CRUD, errors and persistence.

Verification on 21 November 2026 passed the NestJS build, Docker image build,
custom host port 3111, application routes and public assets, synthetic
announcement create/update/delete, 400 and 404 responses, persistence across
Compose down/up, and desktop/mobile browser navigation with reduced motion.

Dependency follow-up for separate review
- [ ] Review the existing dependency advisories reported by npm during Docker installation (18 in the production install, including 2 critical), and the Node engine warning from `@prisma/streams-local`.
