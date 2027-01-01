# New City Starter (SettleHub) — REST API Contract

Base URL (local dev): `http://127.0.0.1:8081/api`
API clients send `Authorization: Bearer <jwt_token>` and receive `{ token, user }` after successful login.

The browser sends `X-SettleHub: browser` on every API request. Successful sign-in sets an HttpOnly cookie and returns `{ user, expiresAt }` with Unix milliseconds. GET /profile/me includes X-Session-Expires as an HTTP date. Sessions expire after 15 minutes. A missing or invalid session returns 401, a forbidden action returns 403 and throttled requests return 429.

---

## 1. Auth & Profile (P2)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register `USER` or `PROVIDER`, create profile, return 201 with verificationRequired and no session |
| `POST` | `/auth/login` | Public | Send email and password. Unverified returns 403 with verificationRequired. Admin returns 202 with adminCodeRequired, then repeat with code |
| `POST` | `/auth/resend-verification` | Public | Send email. Generic 202 |
| `POST` | `/auth/verify-email` | Public | Send token and registration password. Returns 204 |
| `POST` | `/auth/forgot-password` | Public | Send email. Generic 202 |
| `POST` | `/auth/reset-password` | Public | Send token and new password in password. Returns 204 |
| `POST` | `/auth/change-password` | Signed in | Send currentPassword and password. Returns 204 |
| `GET` | `/admin/providers` | ADMIN | Up to 50 pending verified applicants |
| `PUT` | `/admin/providers/{id}` | ADMIN | Send approved as a boolean. Pending decisions only |
| `POST` | `/auth/logout` | Any | Revoke the current session and expire the browser cookie |
| `GET` | `/cities` | Public | List active cities (Pune first) |
| `GET` | `/profile/me` | Any | Get current user's profile |
| `PUT` | `/profile/me` | Any signed-in user | Save name, phone, cityId, preferredArea, budgetMin, budgetMax, occupation, userType and bio |
| `GET` | `/profile/me/photo` | Owner | JPEG with no-store or 204 if absent |
| `POST` | `/profile/me/photo` | Owner | Multipart photo, JPEG/PNG up to 2 MiB, 16 megapixels and 8192 px per side. Returns the normalized JPEG |
| `DELETE` | `/profile/me/photo` | Owner | Remove photo, 204 |

### Profile details

PUT requires a nonblank name and existing cityId. Phone is optional with 7–15 digits, optional leading +, spaces, parentheses or hyphens, up to 20 characters. Each budget limit accepts null or whole rupees from 0 to 2147483647. Minimum cannot exceed maximum. Fractional JSON numbers are rejected for integer fields across the API. Invalid input returns 400. Use the fields map when supplied.

GET and PUT include completion. For example, with name, cityId, userType, preferredArea, both valid budget limits and occupation present, the result is `{"completed":6,"total":8,"percent":75,"missing":["phone","bio"]}`. See the [scoring and storage guide](phase-2c-review.md).

## 2. File Uploads (P3)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/uploads?folder=properties\|marketplace` | Any | Upload image(s) (multipart), returns `{ urls: ["/uploads/..."] }` |

## 3. PG & Room Finder (P3)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/properties` | Any | Filter by `cityId`, `area`, `minRent`, `maxRent`, `sharingType`, `furnishedStatus` |
| `GET` | `/properties/{id}` | Any | Full PG details + owner contact + map link |
| `GET` | `/properties/mine` | `PROVIDER` | List provider's own properties |
| `POST` | `/properties` | `PROVIDER` | Create PG/room listing |
| `PUT` | `/properties/{id}` | Owner/`ADMIN` | Update PG/room listing |
| `DELETE` | `/properties/{id}` | Owner/`ADMIN` | Delete PG/room listing |
| `POST` | `/properties/{id}/requests` | `USER` | Send visit/booking request |
| `GET` | `/properties/requests/me` | Any | Sent requests (user) or received requests (provider) |
| `PUT` | `/properties/requests/{requestId}` | `PROVIDER` | Update request status (`ACCEPTED` / `REJECTED`) |

## 4. Smart Roommate Finder (P3)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/roommates` | Any | Ranked compatible roommate profiles (`score`, `breakdown`) |
| `GET` | `/roommates/me` | Any | Get own roommate profile |
| `PUT` | `/roommates/me` | Any | Create or update own roommate profile |
| `POST` | `/roommates/{targetUserId}/connect` | Any | Send connection request |
| `GET` | `/roommates/requests` | Any | Incoming & outgoing connection requests |
| `PUT` | `/roommates/requests/{requestId}` | Recipient | Accept or reject connection request |

## 5. Moving-Out & Bundle Marketplace (P4)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/marketplace` | Any | Filter by `cityId`, `listingType` (`BUNDLE`/`SINGLE`), `category`, `area`, `maxPrice`, `moveOutBefore`, `status` |
| `GET` | `/marketplace/{id}` | Any | Listing details + `bundleItems[]` + savings + seller info |
| `GET` | `/marketplace/mine` | Any | Listings created by current user |
| `POST` | `/marketplace` | Any | Create `BUNDLE` (with `items[]`) or `SINGLE` listing |
| `PUT` | `/marketplace/{id}` | Seller/`ADMIN` | Update listing and bundle items |
| `PATCH` | `/marketplace/{id}/status` | Seller/`ADMIN` | Mark `AVAILABLE`, `RESERVED`, or `SOLD` |
| `DELETE` | `/marketplace/{id}` | Seller/`ADMIN` | Delete listing |
| `POST` | `/marketplace/{id}/offers` | Any (not seller) | Make an offer on bundle or single item (`requestedItemId` optional if `openToSplit`) |
| `GET` | `/marketplace/{id}/offers` | Seller | View offers on a listing |
| `PUT` | `/marketplace/offers/{offerId}` | Seller | Accept or reject offer |

## 6. REST Messages (P4)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/messages/conversations` | Any | List active conversation threads for current user |
| `GET` | `/messages/thread/{otherUserId}` | Any | Fetch chronological messages (optional `listingId`/`propertyId`) |
| `POST` | `/messages` | Any | Send message `{ receiverId, content, propertyId?, listingId? }` |

## 7. New City Starter Checklist (P5)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/checklist` | Any | Returns `{ tasks[], completedCount, totalCount, percent }` |
| `POST` | `/checklist` | Any | Add a custom task |
| `PUT` | `/checklist/{taskId}` | Owner | Toggle status (`PENDING` / `COMPLETED`) |
| `DELETE` | `/checklist/{taskId}` | Owner | Delete a custom task |

## 8. Reports & Admin Dashboard (P5)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/reports` | Any | Flag a listing (`PROPERTY` or `MARKETPLACE`) with reason |
| `GET` | `/admin/stats` | `ADMIN` | Counts: users, properties, bundles, open reports |
| `GET` | `/admin/users` | `ADMIN` | List all users with status |
| `PATCH` | `/admin/users/{userId}/status` | `ADMIN` | Toggle `ACTIVE` / `SUSPENDED` |
| `GET` | `/admin/reports` | `ADMIN` | List open/resolved reports |
| `PUT` | `/admin/reports/{reportId}` | `ADMIN` | Update status (`RESOLVED` / `DISMISSED`) |
| `DELETE` | `/admin/listings/{type}/{id}` | `ADMIN` | Delete flagged `PROPERTY` or `MARKETPLACE` listing |
