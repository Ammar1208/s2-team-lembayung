# s2-team-lembayung · Section 2 · Group 07
CampusEats for IIUM: one app, every member's shop.
Live: https://s2-team-lembayung.web.app

## Members
| Matric  | Role       | Shop                 | Feature         | Branch                  | Folder                    |
|---------|------------|----------------------|-----------------|-------------------------|---------------------------|
| 2414723 | Setup lead | Kafe Mahallah Uthman | Favourites      | feature-Favourites      | src/features/favourites   |
| 2418747 | Member     | Melati Cafe          | Promotions      | feature-promotions      | src/features/promotions   |
| 2410995 | Member     | Kafe Mahallah Ali    | Opening hours and sold out | feature-opening-hours | src/features/opening-hours |
| 2417639 | Member     | Warung Selera Timur  | Recently Viewed | feature-RecentlyViewed  | src/features/recent       |

## Features
| Feature    | Problem it solves (who it helps)            | Screen / route | Firestore data | Offline strategy |
|------------|---------------------------------------------|----------------|----------------|------------------|
| Favourites | Students find and reorder the food they like quickly, across all shops | /favourites + ♡ toggle on /vendor/:id | favourites/{uid} (itemIds array; owner read/write only) |
| Promotions (2418747) | Vendors run discounts to boost sales; students save money with promo codes at checkout | `/dashboard` (manage) + `/cart` (apply code) | `promos/{code}` (vendorId, vendorOwnerUid, discountType, discountValue, minSpend, active, expiresAt; signed-in read, owner/admin write) | Cache validated promos/UI state locally; require online check for final order placement & discount verification |
| Opening hours and sold out (2410995) | Students avoid ordering from a closed shop or ordering food that has run out; vendors update this live | `/dashboard` (set hours, mark sold out), `/` and `/vendor/:id` (see status) | `vendors/{shopId}` (openTime, closeTime, openHours); `vendors/{shopId}/menu/{itemId}` (soldOut). Public read for approved shops; shop vendor/admin write | Firestore persistent cache shows last saved hours and sold-out state; checkout needs a connection |
|              |                                            |              |                   |                   |

## Run it
1. git clone <https://github.com/Ammar1208/s2-team-lembayung.git> && cd s2-team-lembayung
2. npm install
3. Create .env.local with the VITE_FIREBASE_* keys (from the group chat, never on GitHub)
4. npm run dev

## Test accounts (for the demo; passwords shared privately)
| Role    | Email                   |
|---------|-------------------------|
| Admin   | admin@test.com          |
| Vendor  | vendor-2414723@test.com |
| Student | student@test.com        |

## Tech
React 19 + Vite · React Router · Context API · Firebase Auth, Firestore, Hosting · vite-plugin-pwa (Workbox)

## Releases
- v1.0 (13 Dec): every shop + every feature (screen, data, rule)
- v1.1 (27 Dec): installable, every feature works offline

## AI use
See AI_USAGE.md (each member logs their own entries under their matric).

<!-- Rules: every member's matric must be in the Members table (the status check reads it).
     Matric numbers and test emails only: no names, phone numbers, real emails or passwords. -->