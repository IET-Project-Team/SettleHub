# New City Starter (SettleHub)

> **Your new city, your new beginning.**

A full-stack web platform that helps students and newly relocated employees settle into a new city (starting with **Pune**, designed to scale to Bengaluru, Hyderabad, Mumbai, and beyond) from a single portal.

---

## Team handoff

Read [project.md](project.md) for current progress, open work and assignments. Follow [agent.md](agent.md) for the development and review process.

Run `git fetch origin` and `git show origin/main:project.md` to inspect the latest published tracker without switching branches. With a clean working tree on main, run `git pull --ff-only origin main` to update your files. Back up any previously ignored personal copies of AGENTS.md and PROJECT_CONTEXT.md before the first update.

## Tech Stack
- **Frontend:** React.js (Vite, React Router, Axios)
- **Backend:** Java Spring Boot 3 (Spring Security + JWT, Spring Data JPA / Hibernate)
- **Database:** MySQL 8
- **Media & Maps:** Local multipart image uploads (`/uploads/**`) & embedded map links
- **Messaging:** REST-based inquiry threads

---

## Core MVP Modules
1. **Auth, Profile & City Selection** — JWT authentication (`USER`, `PROVIDER`, `ADMIN`), onboarding preferences, city selection
2. **PG & Room Finder** — Search/filter PGs and rooms by area, budget, sharing type, and furnishing; upload photos; owner contact; map link; visit/booking requests
3. **Smart Roommate Finder** — Profile matching with deterministic rule-based **Compatibility Score (0–100%)** and connection requests
4. **Moving-Out & Second-Hand Marketplace** — Designed around **Move-Out Bundles** so relocating users can offload multiple unwanted items together (furniture, appliances, kitchenware, etc.) in one listing with savings & move-out date, plus single-item support, offers, buyer-seller messages, and `SOLD` tracking
5. **New City Starter Checklist** — Auto-generated city-specific checklist on registration with live completion percentage (`X / Y = Z%`) and custom tasks
6. **Admin Dashboard** — Platform stats, user status management, listing moderation, and report resolution

*(Optional checkpoint after P5: Tiffin & Food Finder, Transport Finder, Local Community.)*

---

## Running Phase 2 locally

Use a Java 17 JDK, Maven, MySQL 8 and a current Node.js installation. In the backend directory, supply DB_URL, DB_USERNAME, DB_PASSWORD and JWT_SECRET in the process environment. JWT_SECRET must be a fresh Base64-encoded random key of at least 32 bytes. Never reuse the previous example key. A local-only alternative is an ignored file at backend/config/application-local.yml with these four uppercase keys.

From backend, run `mvn spring-boot:run "-Dspring-boot.run.profiles=dev,local"` when using that file. With environment variables only, use the dev profile alone. From frontend, run `npm ci` and `npm run dev`. Open http://127.0.0.1:5173 and register an account.

The dev profile binds the API to loopback, permits local HTTP cookies and allows Hibernate schema updates. Keep it off shared hosts. Production uses schema validation, HTTPS cookies and same-origin requests by default. See [Phase 2A controls and release checks](docs/security.md).

## Email and account recovery

When running the backend from its directory with dev,local and no SMTP_HOST, open the newest text file under **backend/.local-mail/**. It contains the same link or code a user would receive by email. This folder contains sensitive local test messages. Keep it private and clear it after testing.

- Register and open the verification link within 24 hours. Enter your registration password, then sign in. Existing Phase 2A users can choose **Resend verification email** on the sign-in page.
- Use **Forgot password?** for a 15-minute reset link. You can also change your password from **My Profile**. Both operations sign out all sessions.
- Provider applicants wait for administrator review before receiving provider privileges. Admin sign-in requires a five-minute email code. Approve or decline applicants from the dashboard.

See [email setup and database upgrade](docs/email-setup.md) for SMTP delivery, migration and troubleshooting.

## Optional local demo

For a fresh disposable database only, activate dev and demo and supply DEMO_PASSWORD as an environment variable. Use a unique passphrase of at least 15 characters and at most 72 UTF-8 bytes. The demo initializer creates six accounts including admin@settlehub.in, rajesh.owner@settlehub.in and aarav.it@settlehub.in. It keeps existing demo passwords and marks reserved demo identities verified. These identities are unavailable outside demo mode. No administrator is created in production.

---

## Phase-by-Phase Roadmap
- **P1:** Requirements, UI design, database design *(complete)*
- **P2:** Registration, verified sign-in, account recovery, user profiles, provider approval and local demo data
- **P3:** PG & Room Finder + Smart Roommate Finder
- **P4:** Moving-Out & Bundle Marketplace + REST messaging
- **P5:** New City Starter Checklist & Admin Dashboard
- **P6 *(Optional Checkpoint)*:** Tiffin, Transport & Local Community
- **P7:** Integration & end-to-end testing
- **P8:** Deployment, documentation & presentation

---

## Project Documentation
- [Requirements & User Stories](docs/requirements.md)
- [Database Schema (MySQL DDL)](docs/database-schema.sql)
- [ER Diagram](docs/er-diagram.md)
- [REST API Contract](docs/api-contract.md)
- [UI Wireframes & Design Tokens](docs/ui-wireframes.md)

## Phase 2C review

Follow the [profile and dashboard walkthrough](docs/phase-2c-review.md). Run `npm test` and `npm run build` in frontend and `mvn clean package` in backend. Phase 2C requires no additional database migration after 2B. Profile photos default to `.profile-photos/` under the API working directory. Configure `app.photo-dir` to a private, writable, persistent directory per environment outside the web root.
