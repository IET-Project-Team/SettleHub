# New City Starter (SettleHub) — Requirements Specification

## 1. Problem Statement
Students and newly relocated working professionals moving to cities like Pune, Bengaluru, Hyderabad, or Mumbai struggle to coordinate essentials across scattered WhatsApp groups, Facebook groups, broker sites, and local contacts. **SettleHub** unifies accommodation, roommate matching, moving-out bundle purchases, and a guided city starter checklist in one platform.

## 2. Target Users & Roles
| Role | Description | Key Permissions |
| :--- | :--- | :--- |
| `USER` | Student or working professional relocating to (or leaving) a city | Search/filter PGs, send visit requests, create roommate profile, connect with roommates, browse/buy bundles, post move-out bundles/items, track starter checklist, report suspicious listings |
| `PROVIDER` | PG/flat owner or seller offering accommodations and items | All browsing actions plus create/edit/delete own PG listings, manage booking requests, create/manage marketplace listings & offers |
| `ADMIN` | Platform moderator | View KPI dashboard, activate/suspend users, remove flagged listings, resolve/dismiss user reports |

## 3. Functional Requirements (MVP — v1.0)

### 3.1 Auth, Profile & City Selection (P2)
- **FR-01:** Users can register with name, email, password, phone, role (`USER` or `PROVIDER`), and initial city (default: **Pune**).
- **FR-02:** Passwords are stored using **BCrypt** hashing; authentication uses stateless **JWT** tokens.
- **FR-03:** On registration, the system automatically creates a `UserProfile` and generates a personalized **Starter Checklist** for the selected city.
- **FR-04:** Users can update their profile (occupation, user type `STUDENT`/`PROFESSIONAL`, preferred area, budget min/max, city).

### 3.2 PG & Room Finder (P3)
- **FR-05:** Providers can create, update, and delete PG/room listings with title, area, rent, deposit, sharing type (`SINGLE`, `DOUBLE`, `TRIPLE`), furnished status (`FURNISHED`, `SEMI_FURNISHED`, `UNFURNISHED`), map link, owner contact, and locally uploaded photos.
- **FR-06:** Users can search and filter listings by city, area, min/max rent, sharing type, and furnishing status.
- **FR-07:** Users can send a visit/booking request with a preferred visit date and message; providers can accept or reject requests.

### 3.3 Smart Roommate Finder (P3)
- **FR-08:** Users can create/update a roommate profile (age, occupation, monthly budget, preferred area, food preference, smoking preference, sleep schedule, gender, gender preference).
- **FR-09:** The system calculates a deterministic **Compatibility Score (0–100%)** against other users in the same city:
  - Preferred Area match: **25 pts**
  - Budget overlap (±₹1,000 = **25 pts**, ±₹2,500 = **15 pts**, else **0 pts**)
  - Food preference match: **20 pts**
  - Smoking preference match: **15 pts**
  - Sleep schedule match: **15 pts**
  - Gender preference acts as a hard filter when explicitly specified.
- **FR-10:** Users can send, accept, or reject roommate connection requests.

### 3.4 Moving-Out & Second-Hand Marketplace (P4)
- **FR-11:** Sellers leaving a city can create a **Move-Out Bundle** (`listingType = BUNDLE`) containing multiple items in one listing (`BundleItem`: name, category, condition, quantity) with a single bundle price, optional `originalTotalValue` (to show savings), `availableUntil` (move-out date), and `openToSplit` flag.
- **FR-12:** Sellers can also list single items (`listingType = SINGLE`) using the same listing structure.
- **FR-13:** Buyers can filter by `listingType` (`BUNDLE` / `SINGLE`), category, area, max price, move-out deadline, and status (`AVAILABLE`, `RESERVED`, `SOLD`).
- **FR-14:** Buyers can submit an offer (for the whole bundle or a single item if `openToSplit = true`) and send REST messages to the seller.
- **FR-15:** Sellers can accept/reject offers and mark listings as `SOLD`.

### 3.5 New City Starter Checklist (P5)
- **FR-16:** Each new user receives a default set of 7 city-settling tasks (accommodation, roommate, bed/desk essentials, tiffin/food info, nearby hospital, grocery store, local transport).
- **FR-17:** Users can toggle tasks between `PENDING` and `COMPLETED` and add custom personal tasks.
- **FR-18:** The dashboard and checklist screen display real-time progress (`completedCount / totalCount = percent%`).

### 3.6 Admin Dashboard & Moderation (P5)
- **FR-19:** Any authenticated user can flag a PG listing or marketplace listing with a reason (`Report`).
- **FR-20:** Admins can view summary counts (users, active PGs, available bundles/items, open reports), activate/suspend users, remove flagged listings, and resolve/dismiss reports.

## 4. Non-Functional Requirements
- **NFR-01 (Security):** Protected endpoints enforce JWT validation and role checks (`ROLE_ADMIN` for `/api/admin/**`). No secrets committed to Git.
- **NFR-02 (Validation):** Server-side Bean Validation (`@Valid`) on all request DTOs and clear JSON error responses.
- **NFR-03 (Performance):** Indexed foreign keys and filter columns (`city_id`, `area`, `rent`, `price`, `status`).
- **NFR-04 (Usability):** Responsive web UI suitable for desktop and mobile viewports.
