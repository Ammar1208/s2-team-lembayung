# s2-team-lembayung · Section 2 · Group 07
CampusEats for IIUM: one app, every member's shop.
Live: https://s2-team-lembayung.web.app

## Members
| Matric  | Role       | Shop                 | Feature         | Branch                  | Folder                    |
|---------|------------|----------------------|-----------------|-------------------------|---------------------------|
| 2414723 | Setup lead | Kafe Mahallah Uthman | Favourite items | feature-Favourites      | src/features/             |
| 2418747 | Member     | Melati Cafe          | Vouchers        | feature-vouchers        | src/features/vouchers     |
| 2410995 | Member     | Kafe Mahallah Ali    | Daily Special   | feature-DailySpecial    | src/features/DailySpecial |
| 2417639 | Member     | Warung Selera Timur  | Recently Viewed | feature-RecentlyViewed  | src/features/recent       |
| 2413979 | Member     | TaTakaYoooo          | Recently Viewed | feature-RecentlyViewed  | src/features/recent       |

## Features
| Feature    | Problem it solves (who it helps)            | Screen / route | Firestore data | Offline strategy |
|------------|---------------------------------------------|----------------|----------------|------------------|
| Favourite items | Easy access to student favourite menus |   //           |                |                  |

## Run it
1. git clone <https://github.com/Ammar1208/s2-team-lembayung.git> && cd s2-team-lembayung
2. npm install
3. Create .env.local with the VITE_FIREBASE_* keys (from the group chat, never on GitHub)
4. npm run dev

## Test accounts (for the demo; passwords shared privately)
| Role    | Email                   |
|---------|-------------------------|
| Admin   | admin@test.com          |
| Vendor  | vendor-2416464@test.com |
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