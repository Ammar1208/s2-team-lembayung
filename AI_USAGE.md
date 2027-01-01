# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## 2413979 (TENGKU MUHAMMAD RIDHWAN BIN TENGKU ZAINAL ABIDIN) — Feature 11: Order chat
- Tool(s) used — OpenAI Codex
- Request — Implement private per-order messages for students and vendors with offline support.
- Implementation — Codex added a shared chat panel to My Orders and the vendor dashboard, Firestore listeners, pending sends and participant checks. It kept the existing cancellation flow and bound messages to the order creation time to prevent access through reused document IDs.
- Issue found during testing — The first version still showed the send form when a conversation failed to load. Codex moved the form into the loaded conversation and checked the revised flow in two Chrome sessions. Local emulator tests covered access controls, message validation, order isolation and offline delivery.
- Netlify preview — Codex added a separate demo build with sample identities and browser-local data for inspection without the team's Firebase configuration. The first browser test found a timestamp serialization bug that hid replies after a role switch. Saving the timestamp in milliseconds fixed the issue.
- Production build — Codex removed the role switch and sample data adapter, built the regular app using the project's web configuration, and verified the published Netlify files. The team's Firebase settings, data and live rules were left unchanged.

## 2414723 (MUHAMMAD AMMAR AFIF BIN MOHD SABRI) — Feature 9: Favourites
- Tool(s): Gemini
- What I asked for: Help updating my Favourites feature, Firestore rules, debugging why the heart icon stayed white on vendor pages.
- What I kept, changed or rejected, and why: I placed my feature files under src/features/favourites/ (favouritesService.js, useAllMenuItems.js, FavouritesPage.jsx, index.js) with feature/owner header comments. I kept the group repo's per-user cart storage key (ce-cart-${storageSuffix}) in CartProvider.jsx and the menu-photo fallback in MenuItemCard.jsx, while adding the favourites/{uid} listener and toggleFavorite, the /favourites route under ProtectedRoute in App.jsx, the Favourites nav link in Header.jsx, and the match /favourites/{uid} rule in firestore.rules.
- One thing the AI got wrong and how I fixed it: When the heart icon stayed white on vendor pages even though Firestore updated and /favourites showed a red heart, the Gemini first suggested a stale closure, auth timing, or emoji font issue. After checking the Firestore (itemIds: ["2414723-uth-1"]), My Favourites, and Kafe Mahallah Uthman, I traced the real bug to MenuList.jsx: new Set(favourites ?? []) converted an omitted favourites prop from VendorPage.jsx into an empty Set, passing isFavorite={false} and blocking MenuItemCard.jsx's fallback to useCart().favourites. I fixed it by changing favSet to favourites ? new Set(favourites) : null and passing isFavorite={favSet ? favSet.has(item.id) : undefined}.

## 2417639 (AMEER NAIM BIN CHE OSMAN) — Feature 4: Easy Ordering (OKU)
- Tool(s): Gemini
- What I asked for: Help designing and implementing Feature #4 (Easy Ordering / OKU) for CampusEats—including Large Text and High Contrast toggles synced to Firestore with `localStorage` offline fallback, One-Tap Reorder from past orders, `firestore.rules` updates, `Header.jsx` navigation integration, and troubleshooting local setup (`.env.local`, `npm install`, auth errors, and Git feature-branch workflow).
- What I kept, changed or rejected, and why: Kept the isolated `OkuSettingsProvider`, `EasyOrderingPage`, CSS accessibility rules, and per-user Firestore security rules because they minimized merge conflicts with teammates and worked offline. Changed the Git workflow from pushing directly to `main` to creating a dedicated `feature-easy-ordering` branch and Pull Request to match the team's repository conventions.
- One thing the AI got wrong and how I fixed it: The initial `EasyOrderingPage.jsx` assumed every saved order had a `lines` array, which caused an `Uncaught TypeError: Cannot read properties of undefined (reading 'map')` white-screen crash when opening `/easy-ordering`. I checked the browser DevTools console, added defensive checks (`Array.isArray(o?.lines)` and optional chaining) in `EasyOrderingPage.jsx`, and cleared stale `campuseats-orders` test data from `localStorage`.

## 2418747 (NAZIM BIN AZMAN) — Feature 10: Promotions (`feat-promotions-2418747`)

- **Tools used:** Gemini, Antigravity
- **Purpose:**
  - Debugged Firestore security rules (`isAdmin()` on vendor creation) and traced `vendorOwnerUid: null` on test orders placed prior to setting `ownerUid`.
  - Scaffolded the Promotions feature under `src/features/promotions/` (`promosService.js`, `VendorPromos.jsx`, `PromoInput.jsx`) and wired minimal integration into `DashboardPage.jsx`, `CartPage.jsx`, and `src/services/orders.js`.
  - Drafted the `/promos/{promoId}` Firestore security rules block under the feature placeholder in `firestore.rules`.
- **Verification & changes made manually:**
  - Published the updated `firestore.rules` in the Firebase Console.
  - Verified lint (`npm run lint`) and build (`npm run build`).
  - Tested promo code creation, active toggling, minimum-spend validation, discount calculation, and order persistence (`promoCode`, `discountAmount`, reduced `total`) end-to-end against Firestore.
  - Reviewed all diffs and committed/pushed manually on branch `feat-promotions-2418747`.

## 2410995 (MEGAT ADHAM HUZAIRI BIN MEGAT AZRIN) - Feature 12: Opening hours and sold out
- Tool(s): Claude
- What I asked for: Help step by step to do Opening hours and sold out feature by myself.
- What the AI gave: Files in src/features/opening-hours/, changes to the dashboard, menu, vendor and cart screens, Firestore rule checks, offline cache in firebase.js.
- What I kept, changed or rejected, and why: I kept the separate src/features/opening-hours/ folder because it keeps my feature apart from my teammates' code. I changed nothing in the code. I tested it with my vendor account and saw Kafe Mahallah Ali showing 9:00 am - 10:00 pm and "Open now" on the vendors page.
- One thing the AI got wrong and how I fixed it: NONE
