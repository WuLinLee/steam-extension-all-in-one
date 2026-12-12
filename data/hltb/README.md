# HLTB offline index data

- HLTB title/hour records remain the `2026-03-27` snapshot.
- `appids.json` is the mapping manifest. AppID entries are split into `appids/00.json` through `appids/16.json`, selected with `steam_appid % 17`.
- `aliases.json` stores normalized ASCII aliases as `[normalized_name, hltb_id, title_shard, release_year]`. Repeated normalized names for different HLTB IDs/years are intentionally retained; empty normalized keys are excluded.
- `appids-jcdoll.json` preserves the MIT-licensed manually curated mapping source used to supplement SteamDB.

## Source and license notes

- `leinstay/steamdb`, release `2026-12-11`, GPL-3.0. Only `steam_appid`, numeric ID extracted from `hltb_url`, and Steam catalog `name` (for aliases) were used. Archive SHA-256: `2451a93e0d481a8581460b91e923d8d84d4cb39f4f194577f406e713177306ea`.
- `jcdoll/hltb-millennium-plugin/backend/game_ids.lua`, MIT. Conflicting AppIDs are excluded.

All AppID mappings are retained only when the referenced HLTB ID exists in the local 28-shard HLTB snapshot. This data note does not change the repository's other license notices.

## Manually verified regional AppID mappings (2026-12-13)

The Clouded Leopard Entertainment Steam store products listed in the generator's MANUAL_STEAM_APPID_MAPPINGS were checked individually against their Steam store pages and matched only to HLTB IDs present in the 2026-03-27 offline snapshot. Existing correct mappings are retained; three incorrect mappings are corrected (Zero no Kiseki Kai, Ao no Kiseki KAI, Märchen Forest).

- Added aliases cover the romanized / Steam English names for Trails/Kiseki games, Nayuta no Kiseki KAI, and Ys X: Proud Nordics.
- No new HLTB title records are created; AppID mappings are emitted only when the target ID exists in the source snapshot.
- Skipped: Trails in the Sky 2nd Chapter (released 2026-09-16, after the HLTB snapshot); Kyoto Xanadu (no matching distinct title in the snapshot); City Hunter (the snapshot has only an unrelated 1990 entry, not the 2026 Steam game); Ys Foliage Ocean in Celceta: Kai (no Steam AppID / not yet listed as released).
- DLC, soundtrack, and demo AppIDs are not treated as game mappings.
