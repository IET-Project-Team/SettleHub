# Phase 2C review guide

Start with a verified test account. Open the dashboard, note the completion percentage and follow the suggested edit. Enter a minimum rent of ₹0 and a maximum of ₹12,000. Save, return to the dashboard and reload. You should still see the same amounts. This one demo connects React state, input validation, authentication, persistence and the dashboard.

## Trace one save

1. In [ProfilePage.jsx](../frontend/src/pages/ProfilePage.jsx), compare `saved` with the editable `form`. Typing changes the draft. Discard copies the last saved values back. Switching cities clears the old area so it cannot accidentally follow the user. A failed save leaves the draft available for retry.
2. In [profile.js](../frontend/src/profile.js), `formFrom` selects editable fields and converts values to strings for HTML inputs. `validate` catches errors early. `payloadFor` maps an empty amount to JSON null and "0" to the number 0. Using a truthiness check on a numeric zero would lose a valid value.
3. In the browser Network panel inspect `PUT /api/profile/me`. The client sends the session cookie and X-SettleHub header. JavaScript cannot read the HttpOnly cookie. Avoid sharing request headers in screenshots. In [ProfileController](../backend/src/main/java/com/settlehub/controller/ProfileController.java), Spring supplies the authenticated identity. A caller cannot select another account by changing a form field.
4. [UpdateProfileRequest](../backend/src/main/java/com/settlehub/dto/UpdateProfileRequest.java) checks individual fields. [ProfileService](../backend/src/main/java/com/settlehub/service/ProfileService.java) checks the city and budget range and updates the account and profile in a transaction. If validation fails, the UI can display the returned field errors. Browser checks give quick feedback and the server enforces the rules even for direct API calls.
5. [ProfileDto](../backend/src/main/java/com/settlehub/dto/ProfileDto.java) calculates completion on the response. The editor replaces the saved snapshot with that response and calls `updateStoredUser` to refresh shared account state. Its stable callback avoids retriggering effects on each render. ProfileLoader fetches server data when the page opens. Reloading verifies persistence.
6. [DashboardPage.jsx](../frontend/src/pages/DashboardPage.jsx) reads saved preferences, shows the next missing item and links to the matching input. Provider status and admin review actions depend on the account. Housing, matching and marketplace tools are upcoming. [SettingsPage.jsx](../frontend/src/pages/SettingsPage.jsx) shows account and session information, links to password change and stores appearance preferences in this browser.

## Explain the score

Each of name, city, profile type, preferred area, budget, occupation, phone and bio earns one point. Budget earns one point when both limits are present and valid. A single limit can still be saved. With only name, city and type, round(100 × 3 / 8) gives 38%. Six items give 75%. A LinkedHashMap preserves the order of missing items so the next suggestion is predictable. Calculating on read avoids a second database column that could get stale. Completion is guidance. Users can leave optional information private.

## Explain the photo

[ProfilePhotoService](../backend/src/main/java/com/settlehub/service/ProfilePhotoService.java) reads the uploaded image format and dimensions, caps input size, crops the center and re-encodes a 320 × 320 JPEG. The server chooses the file path for the signed-in owner. Photo actions save immediately and independently of the form. Discarding text edits leaves the photo unchanged. The photo earns no completion points. Use private persistent storage and include it in backups. A database backup alone will miss photos.

## Three-person review

| Presenter | Demonstrate | Question to answer |
| --- | --- | --- |
| A · identity and API | Trace the authenticated PUT and run the two-session password test | Why must the server identify the owner and revoke both old sessions? |
| B · profile editor | Try a reversed budget, correct it, then change city and save | How do the draft, saved response and database differ? |
| C · dashboard | Show 75% completion, follow a missing field, reload at 390 px and try Settings | Which values survive a browser change and why? |

## Reproduce the checks

From the repository root run `git status --short` and `git diff`. Open newly listed files separately because Git omits untracked files from the diff. Follow [local setup](../README.md) to run both apps.

From backend with JDK 17 run the full suite or either focused test.

```sh
mvn clean package
mvn "-Dtest=ProfileExperienceTest" test
mvn "-Dtest=AccountSecurityTest#passwordChangeRevokesBothExistingSessions" test
```

From frontend after npm ci run the following.

```sh
npm test
npm run build
```

The Java suite uses H2 and MockMvc. Node checks conversion and validation. Browser checks are separate. Use a test database and local mail. Try blocking the cities request in DevTools, then unblock and retry. Interrupt a save, reconnect and verify the draft survives. Test a small PNG, refresh, remove it and check another account cannot see it. Repeat at desktop and phone widths. For password changes, sign into two independent browser profiles and confirm both old sessions lose access.
