# HLTB AppID / alias index data

- HLTB title/hour records remain the `2026-03-27` snapshot.
- AppID mapping source snapshot: `2026-12-11`.
- `appids.json` is the mapping manifest. AppID entries are split into `appids/00.json` through `appids/16.json`, selected with `steam_appid % 17`.
- AppID shard schema v2 uses records shaped as `[steam_appid, hltb_id, offline_title_shard_or_null, related_steam_appids?]`.
- When multiple Steam AppIDs map to the same HLTB ID, each row carries the other AppIDs in the fourth field, sorted numerically. This is a data-backed many-to-one relationship; it does not guess from publisher names.
- A `null` third field means the HLTB ID is not in the local `2026-03-27` duration snapshot. The mapping is still useful for online API retries; it is not an offline title lookup.
- The userscript keeps the direct `/steam/{AppID}` API request first. If it misses, it may try up to three related AppIDs and accepts a result only when its HLTB ID equals the locally mapped HLTB ID. Existing offline AppID/title/alias fallback remains after that.
- `aliases.json` stores normalized ASCII aliases as `[normalized_name, hltb_id, title_shard, release_year]`. Repeated normalized names for different HLTB IDs/years are intentionally retained; empty normalized keys are excluded.
- `appids-jcdoll.json` preserves the MIT-licensed manually curated mapping source used to supplement SteamDB.

## Current mapping summary

The current checked-in AppID data contains 29,586 conflict-free mappings. Grouping by HLTB ID produces 1,129 multi-AppID groups containing 2,478 AppIDs. Example groups include HLTB ID `14320` with Steam AppIDs `538680` and `1450120`, and HLTB ID `118898` with `2570810`, `2731870`, and `3821790`.

The generator now retains valid source mappings even when their HLTB IDs are newer than the offline duration snapshot. Such rows receive a `null` offline-shard field but remain available for the online sibling-AppID lookup.

## Source and license notes

- `leinstay/steamdb`, release `2026-12-11`, GPL-3.0. Only Steam AppIDs, numeric IDs extracted from HLTB URLs, and Steam catalog names (for ASCII aliases) are used. Archive SHA-256: `2451a93e0d481a8581460b91e923d8d84d4cb39f4f194577f406e713177306ea`.
- `jcdoll/hltb-millennium-plugin/backend/game_ids.lua`, MIT. AppIDs with conflicting HLTB IDs across sources are excluded.
- Manually verified regional mappings remain in `MANUAL_STEAM_APPID_MAPPINGS`; these override source conflicts only for the exact AppIDs listed there.

All existing title/hour shards and the alias dataset are unchanged by this relationship-index update.
