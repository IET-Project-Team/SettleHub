# New City Starter (SettleHub) — UI Wireframes & Design Tokens

## 1. Visual Design Tokens (Clean Modern Utility Palette)
- **Primary Brand:** `#1D4ED8` (Royal Blue — trust & clarity)
- **Primary Hover:** `#1E40AF`
- **Accent / Success (Savings & Progress):** `#0F766E` (Teal) / `#16A34A` (Green)
- **Warning (Pending / Move-Out Deadline):** `#D97706` (Amber)
- **Danger (Report / Sold / Suspend):** `#DC2626` (Red)
- **Surface Background:** `#F8FAFC` (Slate 50)
- **Card Background:** `#FFFFFF` with `1px solid #E2E8F0` border & `12px` radius
- **Text Primary / Secondary:** `#0F172A` / `#475569`
- **Typography:** `Inter`, system-ui, sans-serif

---

## 2. Navigation & Screen Map
```mermaid
flowchart TD
    Home["/ (Landing Page)"] --> Login["/login"]
    Home --> Reg["/register (Role + City)"]
    Login --> Dash["/dashboard"]
    Reg --> Dash
    Dash --> Profile["/profile"]
    Dash --> Props["/properties (PG & Rooms)"]
    Props --> PropDet["/properties/:id"]
    Dash --> Room["/roommates (Compatibility Score)"]
    Dash --> Mkt["/marketplace (Move-Out Bundles + Singles)"]
    Mkt --> MktDet["/marketplace/:id"]
    Dash --> Msg["/messages (REST Inbox)"]
    Dash --> Check["/checklist (Starter Progress)"]
    Dash --> Admin["/admin (ADMIN Role Only)"]
```

---

## 3. Core Screen Layouts

### Dashboard (`/dashboard`)
- **Top Bar:** SettleHub logo | City badge (`Pune`) | Links (`PGs`, `Roommates`, `Marketplace`, `Messages`, `Checklist`, `Admin` if admin) | Profile / Logout
- **Hero Progress Card:** *"Welcome to Pune, Aarav!"* — Linear progress bar (`4 of 7 tasks completed = 57%`) + CTA *"Continue Checklist"*
- **Quick Module Cards (3-column grid):**
  1. PG & Room Finder (count of active PGs in city)
  2. Smart Roommate Finder (top match score badge)
  3. Move-Out Bundles (deals saving up to 60%)
- **Pending Requests Summary:** Recent visit requests / roommate invites / bundle offers

### PG & Room Finder (`/properties` & `/properties/:id`)
- **Filter Bar:** Area search | Min–Max Rent | Sharing (`Single/Double/Triple`) | Furnishing | Search button
- **Card Grid:** Cover photo | Rent badge (`₹8,000/mo`) | Title & Area | Sharing & Furnishing chips | *"View Details"*
- **Detail View:** Photo gallery | Owner contact card | Embedded *"Open on Map"* button | *"Request Visit"* form | *"Report Listing"* link

### Smart Roommate Finder (`/roommates`)
- **Top Toggle:** `Matches` | `My Profile` | `Connection Requests`
- **Match Card:** Avatar/Initials | Name, Occupation & Age | **Circular/Pill Compatibility Badge (`92% Match`)** | Score breakdown chips (`Area ✓`, `Budget ✓`, `Food ✓`, `Smoking ✓`, `Sleep ✓`) | *"Connect"* button

### Moving-Out & Bundle Marketplace (`/marketplace` & `/marketplace/:id`)
- **Tab Switch:** `All` | `Move-Out Bundles (Featured)` | `Single Items` + `+ Post Move-Out Bundle` CTA
- **Bundle Card:**
  - Badge: `BUNDLE • 5 ITEMS` (Teal) + `Save 42%` chip
  - Cover photo | Title (e.g., *"Hinjewadi Phase 2 Move-Out Combo"*)
  - Included items preview (`Bed · Study Table · Chair · Mattress · Fan`)
  - Bundle Price (`₹6,500` ~~`₹11,200`~~) | Move-out deadline (`By 31 Jan`)
  - Tag: `Open to split` (if enabled)
- **Create Listing Modal/Page:**
  - Toggle: `Move-Out Bundle` vs `Single Item`
  - Dynamic **Included Items Builder**: `[Item Name] [Category] [Condition] [Qty] [+ Add Another Item]`
  - Upload photos, set bundle price, optional original total value, move-out date, `Open to split` checkbox
- **Detail View:** Full itemized checklist table, savings summary, *"Make Offer"* (whole bundle or pick item if split allowed), *"Message Seller"*, and seller's *"Mark as SOLD"* button

### Checklist (`/checklist`)
- Grouped by category (`Housing`, `Essentials`, `Food & Health`, `Commute`, `Custom`)
- Checkbox toggle updating progress bar instantly
- `+ Add Custom Task` inline input

### Admin Dashboard (`/admin`)
- **KPI Strip:** Total Users | Active PGs | Available Bundles/Items | Open Reports
- **Tabs:** `Reports Queue` | `Users Management` | `Listings Moderation`
