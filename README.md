# New City Starter (SettleHub)

> **Your new city, your new beginning.**

A full-stack web platform that helps students and newly relocated employees settle into a new city (starting with **Pune**, designed to scale to Bengaluru, Hyderabad, Mumbai, and beyond) from a single portal.

---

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

## Demo Accounts (Seeded in P2)
| Role | Name | Email | Password | City / Area |
| :--- | :--- | :--- | :--- | :--- |
| `ADMIN` | SettleHub Admin | `admin@settlehub.in` | `Admin@123` | Pune (All) |
| `PROVIDER` | Rajesh Kulkarni | `rajesh.owner@settlehub.in` | `Owner@123` | Pune — Hinjewadi |
| `PROVIDER` | Sneha Deshmukh | `sneha.owner@settlehub.in` | `Owner@123` | Pune — Baner / Wakad |
| `USER` | Aarav Sharma | `aarav.it@settlehub.in` | `User@123` | Pune — Hinjewadi |
| `USER` | Priya Nair | `priya.dev@settlehub.in` | `User@123` | Pune — Hinjewadi |
| `USER` | Rohan Patil | `rohan.student@settlehub.in` | `User@123` | Pune — Kharadi |

---

## Phase-by-Phase Roadmap
- **P1:** Requirements, UI design, database design *(in progress)*
- **P2:** Registration, login, user profiles & demo data seeder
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
