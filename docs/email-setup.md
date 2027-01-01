# SettleHub account email setup

## Development

Start the backend from its own folder with the dev profile. Add local if you use the ignored config/application-local.yml. Without SMTP_HOST, the server writes one message per file under .local-mail in its working directory. Use synthetic data. Anyone with access to that folder can read links and codes, so keep it private. Do not serve or sync the folder. The browser does not expose a test inbox.

Open http://127.0.0.1:5173. Verification and password reset links contain a temporary token in the URL fragment. Open the complete link. If you refresh the form after the fragment clears, reopen the email. Viewing a link does not consume it. Successful submission consumes it once. Each new email replaces the previous link of the same kind.

## SMTP delivery

Set the following environment variables in the backend process before starting it. Keep credentials outside Git. The default and prod profiles require SMTP settings and HTTPS.

| Variable | Value |
|---|---|
| SMTP_HOST | Provider's authenticated STARTTLS server |
| SMTP_PORT | 587 by default. Use a STARTTLS endpoint |
| SMTP_USERNAME | SMTP username |
| SMTP_PASSWORD | SMTP credential or provider app password |
| MAIL_FROM | Verified sender address |
| APP_PUBLIC_URL | Public HTTPS frontend origin without a path. Dev defaults to http://127.0.0.1:5173 |

Serve the SPA for /verify-email, /reset-password and /forgot-password and forward /api to the backend. Do not enable link rewriting or tracking on account mail. Test a real mailbox you control before release. Verify the sender domain through your mail provider.

The API accepts mail requests asynchronously. A 202 response does not guarantee delivery. A failed delivery logs only its error type. Check SMTP settings, restart the backend if settings changed, then request another email. There is no durable delivery queue. The dev outbox is used only when no SMTP host is configured.

## Existing accounts and databases

Back up before upgrading. In production, run [phase-2b.sql](phase-2b.sql) once on the selected Phase 2A MySQL schema before starting the new backend. The reference schema for new installs already includes the columns. Local dev uses Hibernate update. Do not run the migration again after automatic updates.

Existing profiles, passwords and roles are retained. Earlier accounts start unverified. Use Resend verification email and the current password. If the password was forgotten, a valid reset link establishes mailbox ownership and sets a new password. Never mark all existing accounts verified. Reserved demo identities are excluded from public recovery.

## Controls and operations

- Verification links last 24 hours and require the account password. Reset links last 15 minutes. Administrator codes last five minutes and require the password again. The database holds digests and expiry timestamps. A new password cancels outstanding challenges and sessions and triggers a notification.
- Forgot-password and resend each allow three requests per email and ten per IP per minute. Confirmation and reset submissions each allow ten per IP per minute. Change password permits five per account and ten per IP. A 429 includes Retry-After.
- A provider applicant has regular user permissions until an administrator approves the application. The profile role denotes the requested account type. Use server authorities for permissions. Confirm eligibility offline before deciding. A decision is final through this interface. Email confirmation alone does not establish property ownership.
- Use a real, separately provisioned administrator with a working email address in production. Email codes add a sign-in check but share the same recovery channel. Before handling sensitive production data, consider an independent factor such as a passkey.
