# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## 2414723
- Tool(s): Gemini
- What I asked for: Help updating my Favourites feature, Firestore rules, debugging why the heart icon stayed white on vendor pages.
- What I kept, changed or rejected, and why: I placed my feature files under src/features/favourites/ (favouritesService.js, useAllMenuItems.js, FavouritesPage.jsx, index.js) with feature/owner header comments. I kept the group repo's per-user cart storage key (ce-cart-${storageSuffix}) in CartProvider.jsx and the menu-photo fallback in MenuItemCard.jsx, while adding the favourites/{uid} listener and toggleFavorite, the /favourites route under ProtectedRoute in App.jsx, the Favourites nav link in Header.jsx, and the match /favourites/{uid} rule in firestore.rules.
- One thing the AI got wrong and how I fixed it: When the heart icon stayed white on vendor pages even though Firestore updated and /favourites showed a red heart, the Gemini first suggested a stale closure, auth timing, or emoji font issue. After checking the Firestore (itemIds: ["2414723-uth-1"]), My Favourites, and Kafe Mahallah Uthman, I traced the real bug to MenuList.jsx: new Set(favourites ?? []) converted an omitted favourites prop from VendorPage.jsx into an empty Set, passing isFavorite={false} and blocking MenuItemCard.jsx's fallback to useCart().favourites. I fixed it by changing favSet to favourites ? new Set(favourites) : null and passing isFavorite={favSet ? favSet.has(item.id) : undefined}.