# SettleHub | Contributor and coding agent workflow

Read [project.md](project.md) first. It owns milestone status, evidence and handoffs. This file describes how to work. Use [README.md](README.md) for local setup.

## Review Phase 2C

For Phase 2C review before merge, use these commands from any branch. Fetch updates remote references and leaves your local edits alone.

```sh
git fetch origin
git show origin/feat/phase-2c-profile-dashboard:project.md
git show origin/feat/phase-2c-profile-dashboard:agent.md
git show origin/feat/phase-2c-profile-dashboard:docs/phase-2c-review.md
git diff --stat origin/main...origin/feat/phase-2c-profile-dashboard
```

After merge, read both files from origin/main. For a local run before merge, start from a clean working tree and run `git switch --track origin/feat/phase-2c-profile-dashboard` once. If the local branch already exists, switch to it and run `git pull --ff-only` with its upstream configured. Keep personal changes on a separate branch.

Follow the [review guide](docs/phase-2c-review.md) and the assignments in [project.md](project.md). Verify the saved dashboard after refresh, retry a failed city request, check a zero minimum rent and confirm photo isolation between accounts. Keep the photo directory private and separate for each environment. No additional schema migration is needed after 2B.

## Start a session

1. Read the current request, tracker and relevant issue or pull request. Review `git status -sb`, `git log -3 --oneline` and `git diff --stat`. Check untracked files separately. Preserve teammates’ changes.
2. Run `git fetch origin` and `git show origin/main:project.md` when you need the latest published status. Compare the current branch before editing. Fetch leaves the working directory alone.
3. Identify the current phase, ticket, owner, reviewer and acceptance checks. Work on the agreed scope. Keep future features as plans until requested.
4. From a clean, updated main branch, create a focused branch such as `feat/profile-errors`, `feat/dashboard-states` or `test/two-session-revocation`. Keep separate clones per teammate. Use separate worktrees for simultaneous edits on one machine.

## Implement and explain

- Follow the request through the React page, API client, security rules, controller, service, repository and MySQL schema as applicable. Document the expected success and failure responses before changing a shared API.
- Keep Java 17, Spring Boot 3, Maven, Spring Security, JPA, Bean Validation, MySQL 8 and React with Vite, React Router and Axios. Coordinate architecture changes first.
- Use BCrypt for passwords. Keep browser JWTs in HttpOnly cookies and preserve the browser header, trusted origins, expiration, revocation and account checks. Enforce role and record ownership on the server. Pending or rejected providers have user permissions.
- Keep development, demo and production settings separate. Put local secrets outside tracked files. Never publish credentials, mail previews, reset links, cookies, build output, uploads or dependency directories. Update demo setup instructions without adding passwords.
- Back up existing data before upgrades. Document any migration and test it on a disposable database. Coordinate shared changes to SecurityConfig, App.jsx, styles, schema and API contracts.
- For CDAC review, explain one design decision and one failure path. Record which parts were implemented, reviewed and tested by each person.

## Preserve the planned business rules

- Match roommates within the same city. Apply explicit gender preference as a hard filter. Use area 25, budget 25, food 20, smoking 15 and sleep 15. Test the budget boundaries in [requirements](docs/requirements.md).
- Support move-out bundles with child items, a deadline and optional splitting alongside individual listings. Use REST inquiry threads, local image uploads and map links unless the scope changes.
- Plan seven default checklist tasks per city and show completed count, total and percentage. Agree on the zero-task case and city switching. At the Phase 5 checkpoint, revisit optional modules with the team.

## Verify before claiming completion

| Change | Minimum evidence |
| --- | --- |
| Backend | From backend run `mvn clean package` including tests. Add a relevant success and failure test |
| Frontend | From frontend use `npm ci` for a clean install, then `npm test` and `npm run build`. Check the changed journey at desktop and phone widths |
| Account or schema change | Exercise the affected roles and failure cases on isolated MySQL. Use a local test mailbox |
| Dependencies | Repeat npm and backend advisory checks and record remaining items |
| Documentation only | Check links, filenames, tracker consistency and `git diff --check`. Do not present historical builds as new runs |

## Review and hand off

1. Update [project.md](project.md) in the same PR as the feature. Record partial work even if checks failed. Update requirements, API, schema and setup docs where behavior changed.
2. Inspect `git status --short`, `git diff` and `git diff --cached`. Stage specific paths. Keep the commit focused with a prefix such as feat, fix, test or docs. Do not change remotes or push without the user's authorization.
3. Send the PR for peer review. A reviews B, B reviews C and C reviews A. Include the ticket, changed files, verification evidence, sanitized screenshots, migration instructions, limitations and next step. Merge after review.
4. After pushing, compare HEAD with the remote feature branch and inspect both tracker files there. After merge, verify both files on origin/main. Teammates can fetch and inspect it from any branch. See the tracker for fast-forward instructions.
5. For a paired coding session, show the user the diff, explain the important files and report tests and blockers. Respect review-only requests and pause before committing when asked.

## Design references

[API](docs/api-contract.md) · [Schema](docs/database-schema.sql) · [ER diagram](docs/er-diagram.md) · [Wireframes](docs/ui-wireframes.md) · [Mail](docs/email-setup.md) · [Security](docs/security.md)
