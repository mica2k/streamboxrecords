# Architecture Rules

- Detect Spotify playback through the official iframe controller only for interactive selection players; unlock on playback and count active listening, while other player consumers retain their existing behavior.
- Reuse session-validated historical results supplied by selection load for the investor results view; never fabricate older weeks or fetch private voting tables directly when no historical read action exists.

- Share pure voting-period calculations between the selection function and client; validate mutation week against the current Sheet-backed selection rather than a clock deadline, so countdown expiration cannot close an active lineup.

- Rename investors through a service-role-only transactional function after server-side admin validation, keeping historical display names consistent without changing investor IDs or credentials.

- Keep the weekly signing vote and artist follows in separate database tables because only signing votes determine rankings.
- Route all investor selection reads and writes through the `selection` Edge Function because the selection is private and session-validated server-side.
- Load dashboard result tabs via a dedicated read-only GET adapter behind the existing selection session and server-side admin check with an isolate-local cache and explicit forced refresh; keep its credentials server-only and its light theme scoped so other pages remain unchanged.
- Normalize dashboard rows and calculate all shared URL and cross-filtered reports in a pure client module; use event rows for investor-specific aggregates and show unavailable values when swipe events are absent, so filters cannot present invented totals.
- Resolve and persist artist cover thumbnails during server-side selection refresh so private clients never call third-party oEmbed endpoints.
- Reset an investor's weekly swipes, reviews, and signing vote through one service-role-only database function so partial resets cannot occur.
- Archive each cached weekly artist lineup before replacement so past results retain names and cover imagery.
- Refresh the private selection cache automatically when it is older than five minutes and hourly at minute 15, so week rollover never depends on an admin action.- Order investor swipe decks with a seeded shuffle (investor name + week) and derive duel pairs from the same pure module, so each investor's order is stable across visits.
- Hide artist figures until the investor's own swipe; duels are stored in their own table and sent to the Sheet via the existing Apps Script post (type "duel"), never written to the Sheet directly.
