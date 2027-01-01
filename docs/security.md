# Phase 2A security and deployment notes

## Setup and boundaries

- Use the default or prod profile for deployment. Supply DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET and [mail configuration](email-setup.md) externally. Use a database-specific MySQL account, TLS with certificate verification, and a pre-provisioned schema. Hibernate validates the schema. Back up existing data and test upgrades before switching production databases.
- Replace any database password previously committed or shared and rotate signing keys before deployment. Review historical secrets in repository history separately. Never publish backend/config. Protect that directory with local user permissions.
- Use HTTPS and a same-origin reverse proxy for /api. Serve the built frontend/dist files with SPA routing and a restrictive Content Security Policy. Keep Vite on loopback. Only configure CORS_ALLOWED_ORIGINS for exact trusted frontend origins if required. The server requires a custom browser header and SameSite Strict cookies. Do not have a proxy inject this header. See [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- Use a single API instance. Restarting it signs out every session. Revoked token IDs expire from memory and a new process gets a new issuer. For multiple replicas, use shared revocation and throttle storage and a consistent issuer before scaling.
- Throttling uses a one-minute window per operation, five attempts per normalized email and 30 login or 10 registration attempts per source IP. Successful requests also count. Configure rate limits at the edge for shared networks. Only trust forwarded client addresses from a controlled proxy. The application uses the direct peer address by default.
- Existing regular accounts keep their passwords and must verify their email before signing in. New passwords require 15 or more characters within BCrypt's 72-byte limit. Password resets and changes increment a persistent session version. The next authenticated request rejects earlier sessions. Before public launch, retire old demo rows and provision a real administrator through a controlled process.

## Verification

Run `mvn clean package` in backend and `npm ci`, `npm run build` and `npm audit` in frontend. Integration tests use an isolated H2 database. In staging, verify MySQL startup, registration, profile reload, logout, rejection of revoked tokens, and session expiry. Verify the HTTPS proxy preserves the Secure and HttpOnly cookie attributes. Test disallowed origins and 401 versus 403. Recheck advisory applicability on each dependency update.

## Dependency follow-up

The upgraded Spring Boot 3.5.16 build pins Tomcat 10.1.63, Jackson 2.23.1 and Log4j 2.26.1. Seven packaged libraries still matched OSV advisory records during this review. A match is a release review item. No finding here establishes successful exploitation.

- Review Spring Boot request matching and Spring Security comparisons before deployment. This API has explicit method and path grants, an admin rule and default denial. Keep regression tests for new routes. No ELRequestMatcher is configured.
- The current routes use JSON DTOs, servlet Tomcat and a separate React frontend. They do not use Jetty reactive adapters, server-rendered error views, XSLT, server-sent events or collection form binding. Reassess whenever adding these features.
- The signed JWT parser rejects oversized tokens and non-three-part inputs before calling JJWT. Track the JWE advisory for an upstream fix.
- Recheck Spring and JJWT releases before public launch. Assess a supported framework migration separately if no suitable patch exists on the current line.

- org.springframework.boot spring-boot-autoconfigure 3.5.16 — [GHSA-qrf8-rpgm-gx6r](https://osv.dev/vulnerability/GHSA-qrf8-rpgm-gx6r)
- org.springframework spring-web 6.2.19 — [GHSA-53cv-4frm-9p27](https://osv.dev/vulnerability/GHSA-53cv-4frm-9p27), [GHSA-549f-4rpc-3rw9](https://osv.dev/vulnerability/GHSA-549f-4rpc-3rw9)
- org.springframework spring-beans 6.2.19 — [GHSA-96vf-qc2m-7q49](https://osv.dev/vulnerability/GHSA-96vf-qc2m-7q49)
- org.springframework spring-webmvc 6.2.19 — [GHSA-cqhh-73qg-8434](https://osv.dev/vulnerability/GHSA-cqhh-73qg-8434), [GHSA-j9f9-w8pj-32f8](https://osv.dev/vulnerability/GHSA-j9f9-w8pj-32f8), [GHSA-pc63-qcmh-9cmg](https://osv.dev/vulnerability/GHSA-pc63-qcmh-9cmg)
- org.springframework.security spring-security-web 6.5.11 — [GHSA-jvvm-h938-83p5](https://osv.dev/vulnerability/GHSA-jvvm-h938-83p5), [GHSA-vj7f-9q44-g5xv](https://osv.dev/vulnerability/GHSA-vj7f-9q44-g5xv)
- io.jsonwebtoken jjwt-impl 0.13.0 — [GHSA-j78m-9g88-c867](https://osv.dev/vulnerability/GHSA-j78m-9g88-c867)
- org.springframework.security spring-security-core 6.5.11 — [GHSA-vj7f-9q44-g5xv](https://osv.dev/vulnerability/GHSA-vj7f-9q44-g5xv)
