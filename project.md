# SettleHub | Shared project progress

**Phase 2 is open. Phase 2C passed local verification. Team review and the Phase 2D checklist decision are next.**

SettleHub is a three-person CDAC project for students and professionals relocating to Pune. It brings housing, roommate matching, move-out bundles and settling-in tasks into one application. The landing page includes interactive examples of planned features.

[Setup](README.md) · [Team and agent workflow](agent.md) · [Requirements](docs/requirements.md) · [API contract](docs/api-contract.md) · [Database design](docs/database-schema.sql)

## Get the latest progress

For Phase 2C review before merge, use these commands from any branch. Fetch updates remote references and leaves your local edits alone.

```sh
git fetch origin
git show origin/feat/phase-2c-profile-dashboard:project.md
git show origin/feat/phase-2c-profile-dashboard:agent.md
git show origin/feat/phase-2c-profile-dashboard:docs/phase-2c-review.md
git diff --stat origin/main...origin/feat/phase-2c-profile-dashboard
```

After merge, use the shared main branch to see the latest milestone and workflow.

```sh
git fetch origin
git show origin/main:project.md
git show origin/main:agent.md
git log -5 --oneline origin/main
```

To update your local files, first run `git status --short`. Save any work on its own branch. If you have personal copies of the previously ignored AGENTS.md or PROJECT_CONTEXT.md, back them up outside the repository before updating. With a clean working tree, run the following.

```sh
git switch main
git pull --ff-only origin main
```

If Git reports divergence, inspect the branch history with your team before reconciling it. Avoid discarding local commits. A pull updates main only. A feature branch keeps its own snapshot until you integrate main. The shared record changes when someone updates this file and the change reaches main.

## Milestones

| Phase | Status | Deliverable |
| --- | --- | --- |
| 1 | Complete | Requirements, wireframes, reference schema and Git setup |
| 2A | Implemented | Session handling, authorization, validation, rate limits and demo isolation |
| 2B | Verified locally | Email verification, recovery, password changes, admin sign-in codes and provider decisions |
| 2C | Verified locally | Profile completeness, city loading and retry, actionable dashboard and mobile states |
| 2D | Proposed | Agree on seven starter tasks, first progress indicator and city change behavior. Decide whether to bring initial persistence forward from Phase 5 |
| 2E | Planned | Test the complete onboarding journey across roles, devices and MySQL |
| 3A | Planned | Property management, local image uploads, map links, filters and visit requests |
| 3B | Planned | Roommate preferences, compatibility breakdown and connection requests |
| 4 | Planned | Bundles and singles, split offers, REST messages, reservations and sold state |
| 5 | Planned | Persistent checklist, custom tasks, admin statistics, reports and moderation |
| 6 | Decision after Phase 5 | Revisit food, transport and community before integration |
| 7–8 | Planned | End-to-end verification, deployment, documentation and CDAC presentation |

## Phase 2C peer review

Start with the [walkthrough](docs/phase-2c-review.md). The dashboard reads eight completion items from the profile API and links to the next missing detail. Changing city clears the old area. A failed save preserves the draft. Photos save separately from the form, and theme choices stay in the current browser. Test with a separate local account and database.

Review is pending. Record the reviewer, branch or commit, checks performed and outstanding issues in the pull request. Phase 2D still needs agreement on starter tasks, persistence and city changes.

Proposed assignments until the team confirms names. Check the open pull requests before claiming work.

| Owner | Review task | Evidence for review | Reviewer |
| --- | --- | --- | --- |
| A · identity and matching | Review the eight completion fields and run the two-session password regression | Both old tokens return 401 and the new password works. Document the completion formula with one example | C |
| B · profiles and housing | Show field-specific profile errors and let the user retry a failed city load | Show invalid and valid budgets, retry and a saved city surviving refresh | A |
| C · dashboard and marketplace | Show saved city and completion state, distinguish upcoming modules, check phone layout | Before and after screenshots at desktop and 390 px, plus a loading or error case | B |

**Phase 2C exit check:** Register, verify, sign in, update preferences and reload. The dashboard must agree with the saved profile. Repeat at phone width. Each contributor should explain a request, one failure case and the code they changed.

## Where the code lives

| Path | Purpose |
| --- | --- |
| [frontend/src](frontend/src) | Vite and React. App routes, pages, protected navigation, auth state and Axios client |
| [backend Java](backend/src/main/java/com/settlehub) | Spring Boot 3 and Java 17. Security filters, controllers, DTOs, services, JPA repositories and entities |
| [Backend tests](backend/src/test/java/com/settlehub) | MockMvc integration tests using H2. Run MySQL checks separately |
| [Database upgrade](docs/phase-2b.sql) | One-time change for an existing Phase 2A MySQL schema. Check the schema first |
| [Mail setup](docs/email-setup.md) | Local outbox, SMTP settings and account migration |
| [Security notes](docs/security.md) | Deployment constraints and dependency follow-up |

## Verified history and open work

### 2027-01-01 · Phase 2C · feat/phase-2c-profile-dashboard

- [Review guide](docs/phase-2c-review.md) covers the profile API, private photo storage, React editor, city retry, dashboard and settings. Assignments above are proposed for the team review.
- Maven passed 30 tests with H2. Five frontend tests and the production build passed. Chrome against isolated MySQL and local test mail covered account flows, admin approval, city and save failures, profile refresh, photos and settings. Layout checks included 1366, 390 and 320 px.
- No schema change after 2B. Configure private persistent storage with app.photo-dir for deployment. The release items below remain open.
- Next, B can propose seven starter tasks, C can sketch the progress display and A can review persistence and city-change rules with both teammates before 2D.

### Phase 2A and 2B · [31e58a2](https://github.com/IET-Project-Team/SettleHub/commit/31e58a2)

- The recorded Maven run passed 25 tests. The Vite production build passed. The npm audit reported zero findings at that check.
- Isolated MySQL 8 upgrade, Chrome desktop and mobile flows, local outbox, authenticated local STARTTLS, admin code and provider approval passed. Newly registered users must verify before sign-in. Existing Phase 2A accounts can request a fresh verification email.
- Public release remains pending. Verify delivery to a controlled real inbox, review the seven backend dependency matches recorded in the security notes, and confirm production configuration. The current session controls assume one API instance.
- Housing, matching, marketplace and checklist examples on the homepage are previews. Current admin functionality covers provider applications. The complete moderation dashboard is planned.

## Update this record with every feature PR

Change the top summary, milestone status and next tasks together. Add an entry below using this template. Use a branch or PR reference while work is open. Link a merged commit later if useful. Never guess a commit hash or report a test that was not run.

```text
Date / phase / owner / branch or PR
Implemented and affected paths
Checks run, results and checks still pending
Configuration or schema changes, without secret values
Remaining blocker or decision
Next task, owner and reviewer
```
