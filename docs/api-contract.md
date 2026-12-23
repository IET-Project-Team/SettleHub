# New City Starter (SettleHub) — REST API Contract

Base URL (local dev): `http://localhost:8080/api`  
Auth header: `Authorization: Bearer <jwt_token>`

---

## 1. Auth & Profile (P2)
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register `USER` or `PROVIDER`, create profile & generate checklist |
| `POST` | `/auth/login` | Public | Login, returns `{ token, user }` |
| `GET` | `/cities` | Public | List active cities (Pune first) |
| `GET` | `/profile/me` | Any | Get current user's profile |
| `PUT` | `/profile/me` | Any | Update city, area, budget, occupation, userType |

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
