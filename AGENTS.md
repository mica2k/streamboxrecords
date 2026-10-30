# Architecture Rules

- Share pure voting-period calculations between the selection function and client; validate mutation week against the current Sheet-backed selection rather than a clock deadline, so countdown expiration cannot close an active lineup.

- Rename investors through a service-role-only transactional function after server-side admin validation, keeping historical display names consistent without changing investor IDs or credentials.

- Keep the weekly signing vote and artist follows in separate database tables because only signing votes determine rankings.
- Route all investor selection reads and writes through the `selection` Edge Function because the selection is private and session-validated server-side.
- Load dashboard result tabs via a dedicated read-only GET adapter behind the existing selection session and server-side admin check; keep its credentials server-only and its light theme scoped so other pages remain unchanged.
- Resolve and persist artist cover thumbnails during server-side selection refresh so private clients never call third-party oEmbed endpoints.
- Reset an investor's weekly swipes, reviews, and signing vote through one service-role-only database function so partial resets cannot occur.
- Archive each cached weekly artist lineup before replacement so past results retain names and cover imagery.
- Refresh the private selection cache automatically when it is older than five minutes and hourly at minute 15, so week rollover never depends on an admin action.