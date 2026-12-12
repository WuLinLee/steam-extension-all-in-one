#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
将社区 HLTB CSV 快照清洗成按英文标题首字符分片的紧凑 JSON。
用法（在仓库根目录运行）：
    python scripts/split_hltb_dataset.py
    python scripts/split_hltb_dataset.py --input hltb_dataset_filtered.csv --output data/hltb
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import unicodedata
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT_DATE = "2026-03-27"
APPID_SNAPSHOT_DATE = "2026-12-11"
APPID_SHARD_COUNT = 17
APPID_SCHEMA_VERSION = 2
STEAMDB_ARCHIVE_SHA256 = "2451a93e0d481a8581460b91e923d8d84d4cb39f4f194577f406e713177306ea"
BUCKETS = ["0-9", *list("abcdefghijklmnopqrstuvwxyz"), "other"]

REQUIRED_COLUMNS = {
    "id",
    "name",
    "type",
    "platform",
    "release_year",
    "main_story",
    "main_plus_sides",
    "completionist",
    "all_styles_polled",
}

# HLTB 快照 CSV 没有导出 game_alias 字段时，保留已核实的英文别名。
# key 为 HLTB ID；别名同时写入对应游戏记录和 aliases.json 查询索引。
MANUAL_ALIASES_BY_ID: dict[int, list[str]] = {
    156025: ["Sora no Kiseki the 1st"],
    6426: ["Nayuta no Kiseki KAI", "Nayuta no Kiseki"],
    10598: ["Ao no Kiseki Kai", "The Legend of Heroes: Ao no Kiseki KAI"],
    10599: ["Zero no Kiseki Kai", "The Legend of Heroes: Zero no Kiseki Kai"],
    14320: ["Sen no Kiseki I KAI", "The Legend of Heroes: Sen no Kiseki I KAI -Thors Military Academy 1204-"],
    23196: ["Sen no Kiseki II KAI", "The Legend of Heroes: Sen no Kiseki II KAI -The Erebonian Civil War-"],
    55663: ["Sen no Kiseki III", "The Legend of Heroes: Sen no Kiseki III"],
    69471: ["Sen no Kiseki IV", "The Legend of Heroes: Sen no Kiseki IV -THE END OF SAGA-"],
    82480: ["Hajimari no Kiseki", "The Legend of Heroes: Hajimari no Kiseki"],
    94547: ["Kuro no Kiseki", "The Legend of Heroes: Kuro no Kiseki"],
    115699: ["Kuro no Kiseki II", "The Legend of Heroes: Kuro no Kiseki II -Crimson Sin-"],
    153294: ["Kai no Kiseki", "The Legend of Heroes: Kai no Kiseki -Farewell, O Zemuria-"],
    70939: ["Ys IX Monstrum Nox"],
    118898: ["Ys X Proud Nordics", "Ys X: Proud Nordics"],
}

MANUAL_STEAM_APPID_MAPPINGS: list[tuple[int, int, str]] = [
    (1450120, 14320, "The Legend of Heroes: Sen no Kiseki I KAI -Thors Military Academy 1204-"),
    (1450090, 23196, "The Legend of Heroes: Sen no Kiseki II KAI -The Erebonian Civil War-"),
    (1450080, 55663, "The Legend of Heroes: Sen no Kiseki III"),
    (1457510, 69471, "The Legend of Heroes: Sen no Kiseki IV -THE END OF SAGA-"),
    (1457520, 10599, "The Legend of Heroes: Zero no Kiseki Kai"),
    (1461920, 10598, "The Legend of Heroes: Ao no Kiseki KAI"),
    (1811950, 94547, "The Legend of Heroes: Kuro no Kiseki"),
    (1562940, 82480, "THE LEGEND OF HEROES: HAJIMARI NO KISEKI"),
    (1732390, 6426, "Nayuta no Kiseki: KAI"),
    (2113920, 115699, "The Legend of Heroes: Kuro no Kiseki II -CRIMSON SiN-"),
    (1732330, 70939, "Ys IX -Monstrum NOX-"),
    (3319980, 153294, "The Legend of Heroes: Kai no Kiseki -Farewell, O Zemuria-"),
    (3447040, 156025, "Sora no Kiseki the 1st"),
    (3821790, 118898, "Ys X: Proud Nordics"),
    (1732340, 103815, "DEMON GAZE EXTRA"),
    (1507720, 100918, "Märchen Forest"),
]

MANUAL_ALIAS_TARGETS: dict[str, tuple[int, ...]] = {
    "ao no kiseki kai": (10598,),
    "the legend of heroes ao no kiseki kai": (10598,),
    "zero no kiseki kai": (10599,),
    "the legend of heroes zero no kiseki kai": (10599,),
    "marchen forest": (100918,),
}

OPTIONAL_ALIAS_COLUMNS = (
    "game_alias",
    "game_aliases",
    "aliases",
    "alternative_names",
    "alt_names",
)


def normalize_alias(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", str(value or ""))
    normalized = "".join(
        char for char in normalized
        if unicodedata.category(char) != "Mn"
    )
    normalized = re.sub(r"[™®©]", "", normalized)
    normalized = re.sub(r"[’'\x60]", "", normalized)
    normalized = normalized.replace("&", " and ").lower()
    normalized = re.sub(r"[^a-z0-9]+", " ", normalized)
    return re.sub(r"\s+", " ", normalized).strip()


def parse_aliases(row: dict[str, Any], game_id: int, canonical_name: str) -> list[str]:
    values: list[str] = []
    for column in OPTIONAL_ALIAS_COLUMNS:
        raw = str(row.get(column) or "").strip()
        if not raw:
            continue
        parsed: Any = None
        if raw.startswith("["):
            try:
                parsed = json.loads(raw)
            except json.JSONDecodeError:
                parsed = None
        if isinstance(parsed, list):
            values.extend(str(item).strip() for item in parsed if str(item).strip())
        elif parsed is not None:
            values.append(str(parsed).strip())
        elif any(separator in raw for separator in (";", "|", "\n")):
            values.extend(
                part.strip()
                for part in re.split(r"[;|\n]+", raw)
                if part.strip()
            )
        else:
            values.append(raw)

    values.extend(MANUAL_ALIASES_BY_ID.get(game_id, []))
    canonical = normalize_alias(canonical_name)
    unique: list[str] = []
    seen = {canonical} if canonical else set()
    for value in values:
        normalized = normalize_alias(value)
        # 离线库只收录可用于英文标题匹配的 ASCII 名称/罗马音。
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        unique.append(value.strip())
    return unique


def simplify_alias(value: str) -> str:
    normalized = normalize_alias(value)
    return re.sub(
        r"\s+(?:deluxe|ultimate|definitive|complete|enhanced|special|anniversary|goty|game of the year|remastered|remake|directors cut|collection|steam edition)(?: edition)?$",
        "",
        normalized,
    ).strip()


def parse_int(value: Any, default: int = 0) -> int:
    try:
        number = float(str(value or "").strip())
        return int(number) if math.isfinite(number) else default
    except (TypeError, ValueError, OverflowError):
        return default


def parse_hours(value: Any) -> float | None:
    try:
        number = float(str(value or "").strip())
    except (TypeError, ValueError, OverflowError):
        return None

    if not math.isfinite(number) or number <= 0:
        return None

    # 脚本界面最多显示一位小数，预先舍入以压缩 JSON。
    return round(number, 1)


def get_bucket(name: str) -> str:
    # 与用户脚本中的 getHltbShardKey 使用相同规则：
    # NFKD 去重音符号，再取第一个 ASCII 英文字母或数字。
    normalized = unicodedata.normalize("NFKD", name)
    ascii_alnum = "".join(
        char.lower()
        for char in normalized
        if char.isascii() and char.isalnum()
    )

    if not ascii_alnum:
        return "other"

    first = ascii_alnum[0]
    return first if "a" <= first <= "z" else "0-9"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="生成 Steam++ HLTB 字母分片 JSON"
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=ROOT / "hltb_dataset_filtered.csv",
        help="上游 hltb_dataset_filtered.csv 路径",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "data" / "hltb",
        help="JSON 分片输出目录，默认 data/hltb",
    )
    parser.add_argument(
        "--steamdb-extract",
        type=Path,
        default=ROOT / "steamdb_hltb_extract.jsonl",
        help="可选的 SteamDB JSONL 提取文件，每行 [steam_appid, hltb_id, steam_name]",
    )
    parser.add_argument(
        "--jcdoll-map",
        type=Path,
        default=ROOT / "data" / "hltb" / "appids-jcdoll.json",
        help="MIT 映射来源 JSON，默认 data/hltb/appids-jcdoll.json",
    )
    args = parser.parse_args()

    if not args.input.is_file():
        raise SystemExit(
            f"找不到 CSV：{args.input}\n"
            "请先把 hltb_dataset_filtered.csv 放在仓库根目录，"
            "或通过 --input 指定路径。"
        )

    buckets: dict[str, list[list[Any]]] = {
        key: [] for key in BUCKETS
    }
    alias_index: dict[str, set[tuple[int, str, int]]] = {}
    records_by_id: dict[int, tuple[str, list[Any]]] = {}

    with args.input.open("r", encoding="utf-8-sig", newline="") as csv_file:
        reader = csv.DictReader(csv_file)
        actual_columns = set(reader.fieldnames or [])
        missing = REQUIRED_COLUMNS - actual_columns

        if missing:
            raise SystemExit(
                "CSV 缺少必要字段：" + ", ".join(sorted(missing))
            )

        for row in reader:
            game_id = parse_int(row.get("id"))
            name = str(row.get("name") or "").strip()
            game_type = str(row.get("type") or "").strip().lower()

            if game_id <= 0 or not name:
                continue
            if game_type not in {"game", "sports"}:
                continue

            main_story = parse_hours(row.get("main_story"))
            main_extra = parse_hours(row.get("main_plus_sides"))
            completionist = parse_hours(row.get("completionist"))

            # 与 v2.28 原筛选规则一致：至少有一项有效时长。
            if not any(
                value is not None
                for value in (main_story, main_extra, completionist)
            ):
                continue

            release_year = parse_int(row.get("release_year"))
            platform = str(row.get("platform") or "")
            is_pc = bool(re.search(r"\bPC\b", platform, flags=re.IGNORECASE))
            all_styles_polled = max(
                0, parse_int(row.get("all_styles_polled"))
            )

            aliases = parse_aliases(row, game_id, name)
            bucket = get_bucket(name)

            # 数组字段顺序必须与脚本中的 HLTB_RECORD_INDEX 一致：
            # [id, name, year, pc, main, extra, completionist, votes, aliases]
            record = [
                game_id,
                name,
                release_year,
                is_pc,
                main_story,
                main_extra,
                completionist,
                all_styles_polled,
                aliases,
            ]
            buckets[bucket].append(record)
            records_by_id[game_id] = (bucket, record)

            for alias in aliases:
                normalized_alias = normalize_alias(alias)
                # 纯中文/日文等名称标准化后为空，不能写入空索引键。
                if normalized_alias:
                    alias_index.setdefault(normalized_alias, set()).add(
                        (game_id, bucket, release_year)
                    )

    # 先合并两份来源的 AppID 映射，并排除同一 AppID 指向不同 HLTB ID 的冲突。
    steamdb_rows: list[tuple[int, int, str]] = []
    if args.steamdb_extract.is_file():
        with args.steamdb_extract.open("r", encoding="utf-8") as source_file:
            for line_number, line in enumerate(source_file, 1):
                if not line.strip():
                    continue
                try:
                    item = json.loads(line)
                    if not isinstance(item, list) or len(item) < 3:
                        continue
                    app_id = parse_int(item[0])
                    hltb_id = parse_int(item[1])
                    steam_name = str(item[2] or "").strip()
                    if app_id > 0 and hltb_id > 0:
                        steamdb_rows.append((app_id, hltb_id, steam_name))
                except (json.JSONDecodeError, TypeError, ValueError):
                    print(f"警告：跳过 SteamDB JSONL 第 {line_number} 行（格式无效）")
    else:
        print(f"未找到 SteamDB 提取文件，跳过 SteamDB 映射：{args.steamdb_extract}")

    jcdoll_rows: list[tuple[int, int, str]] = []
    if args.jcdoll_map.is_file():
        try:
            source_payload = json.loads(args.jcdoll_map.read_text(encoding="utf-8"))
            for item in source_payload.get("records", []):
                if isinstance(item, list) and len(item) >= 2:
                    app_id = parse_int(item[0])
                    hltb_id = parse_int(item[1])
                    source_title = str(item[2] or "").strip() if len(item) > 2 else ""
                    if app_id > 0 and hltb_id > 0:
                        jcdoll_rows.append((app_id, hltb_id, source_title))
        except (OSError, json.JSONDecodeError, TypeError, ValueError) as error:
            print(f"警告：读取 MIT AppID 映射失败：{error}")
    else:
        print(f"未找到 MIT AppID 映射文件，跳过该来源：{args.jcdoll_map}")

    mapping_candidates: dict[int, set[int]] = {}
    for app_id, hltb_id, _ in [*steamdb_rows, *jcdoll_rows]:
        mapping_candidates.setdefault(app_id, set()).add(hltb_id)
    conflicting_appids = {
        app_id for app_id, hltb_ids in mapping_candidates.items()
        if len(hltb_ids) > 1
    }

    # 手工核实的亚洲版 Steam 商店条目优先于第三方汇总中的错配/冲突。
    # 即使 HLTB ID 不在本地时长快照，也保留映射供在线 API 的同组 AppID 重试使用。
    manual_mapping_records: list[tuple[int, int, str]] = []
    for app_id, hltb_id, steam_name in MANUAL_STEAM_APPID_MAPPINGS:
        if app_id <= 0 or hltb_id <= 0:
            continue
        mapping_candidates[app_id] = {hltb_id}
        conflicting_appids.discard(app_id)
        manual_mapping_records.append((app_id, hltb_id, steam_name))

    # 保留所有来源一致的有效 AppID -> HLTB ID 关系。
    # bucket 为 None 表示该 HLTB ID 不在本地时长快照，但仍可参与在线 API 关联查询。
    appid_records: dict[int, tuple[int, str | None]] = {}
    for app_id, hltb_ids in mapping_candidates.items():
        if app_id in conflicting_appids or len(hltb_ids) != 1:
            continue
        hltb_id = next(iter(hltb_ids))
        if hltb_id <= 0:
            continue
        located = records_by_id.get(hltb_id)
        appid_records[app_id] = (hltb_id, located[0] if located else None)

    # 只有同一 HLTB ID 在离线库中存在、且当前标题逻辑不能直接命中的 Steam 英文名才作为别名。
    steamdb_aliases_added = 0
    steamdb_empty_names_skipped = 0
    for app_id, source_hltb_id, steam_name in steamdb_rows:
        final_mapping = appid_records.get(app_id)
        if not final_mapping:
            continue
        # 用最终核实后的 AppID 映射决定名称别名目标，避免把亚洲版标题写到欧美版 HLTB 条目。
        hltb_id = final_mapping[0]
        located = records_by_id.get(hltb_id)
        if not located:
            continue
        bucket, record = located
        normalized_alias = normalize_alias(steam_name)
        if not normalized_alias:
            steamdb_empty_names_skipped += 1
            continue
        canonical = normalize_alias(str(record[1] or ""))
        existing_aliases = {
            normalize_alias(str(alias))
            for alias in (record[8] if isinstance(record[8], list) else [])
            if normalize_alias(str(alias))
        }
        if normalized_alias == canonical or simplify_alias(steam_name) == canonical:
            continue
        if normalized_alias in existing_aliases:
            continue
        before = len(alias_index.get(normalized_alias, set()))
        alias_index.setdefault(normalized_alias, set()).add(
            (hltb_id, bucket, parse_int(record[2]))
        )
        if len(alias_index[normalized_alias]) > before:
            steamdb_aliases_added += 1

    # 修复已确认被来源 AppID 错配污染的别名键；其余重复候选仍全部保留。
    for normalized_alias, target_ids in MANUAL_ALIAS_TARGETS.items():
        resolved: set[tuple[int, str, int]] = set()
        for target_id in target_ids:
            located = records_by_id.get(target_id)
            if located:
                resolved.add((target_id, located[0], parse_int(located[1][2])))
        if normalized_alias and resolved:
            alias_index[normalized_alias] = resolved

    args.output.mkdir(parents=True, exist_ok=True)

    total_records = 0
    total_bytes = 0
    shard_stats: list[tuple[str, int, int]] = []

    for bucket in BUCKETS:
        records = buckets[bucket]
        payload = {
            "v": 1,
            "snapshot": SNAPSHOT_DATE,
            "count": len(records),
            "records": records,
        }
        content = json.dumps(
            payload,
            ensure_ascii=False,
            separators=(",", ":"),
        ) + "\n"

        output_file = args.output / f"{bucket}.json"
        output_file.write_text(content, encoding="utf-8")

        byte_size = output_file.stat().st_size
        total_records += len(records)
        total_bytes += byte_size
        shard_stats.append((bucket, len(records), byte_size))

    print(f"CSV：{args.input}")
    print(f"输出：{args.output}")
    print(f"有效记录：{total_records:,}")
    print(f"JSON 总大小：{total_bytes:,} bytes")
    print("\n各分片：")

    for bucket, count, byte_size in sorted(
        shard_stats, key=lambda item: item[2], reverse=True
    ):
        print(
            f"  {bucket:>5}.json  "
            f"{count:>6,} 条  {byte_size:>9,} bytes"
        )

    alias_entries = [
        [alias, game_id, bucket, release_year]
        for alias in sorted(alias_index)
        for game_id, bucket, release_year in sorted(alias_index[alias])
        if alias
    ]
    alias_payload = {
        "v": 1,
        "snapshot": APPID_SNAPSHOT_DATE,
        "hltb_snapshot": SNAPSHOT_DATE,
        "count": len(alias_entries),
        "sources": [
            {
                "repository": "leinstay/steamdb",
                "snapshot": APPID_SNAPSHOT_DATE,
                "license": "GPL-3.0",
                "field": "name",
            },
            {
                "repository": "WuLinLee/steam-extension-all-in-one",
                "manual_aliases_preserved": True,
            },
            {
                "type": "manual_regional_steam_appid_mappings",
                "verification": "Steam store product pages + local 2026-03-27 HLTB snapshot",
                "records": len(manual_mapping_records),
            },
        ],
        "aliases": alias_entries,
    }
    alias_file = args.output / "aliases.json"
    alias_content = json.dumps(
        alias_payload,
        ensure_ascii=False,
        separators=(",", ":"),
    ) + "\n"
    alias_file.write_text(alias_content, encoding="utf-8")
    print(f"英文别名：{len(alias_entries):,} 条（{alias_file}）")
    print(f"SteamDB 新增英文别名：{steamdb_aliases_added:,} 条")
    print(f"SteamDB 空标准化名称跳过：{steamdb_empty_names_skipped:,} 条")

    # 按 HLTB ID 汇总所有来源一致的 Steam AppID，形成明确的多对一关系。
    # 每条 AppID 记录额外保存同组其他 AppID，供在线 API 未命中时重试。
    appids_by_hltb_id: dict[int, list[int]] = {}
    for app_id, (hltb_id, _) in appid_records.items():
        appids_by_hltb_id.setdefault(hltb_id, []).append(app_id)
    for related_ids in appids_by_hltb_id.values():
        related_ids.sort()

    multi_appid_groups = {
        hltb_id: app_ids
        for hltb_id, app_ids in appids_by_hltb_id.items()
        if len(app_ids) > 1
    }
    appids_in_multi_appid_groups = sum(
        len(app_ids) for app_ids in multi_appid_groups.values()
    )
    online_only_mappings = sum(
        1 for _, bucket in appid_records.values() if bucket is None
    )

    # 17 为质数，避免 AppID 多以 0 结尾时取模分布失衡。
    appid_shards: list[list[list[Any]]] = [
        [] for _ in range(APPID_SHARD_COUNT)
    ]
    for app_id, (hltb_id, bucket) in sorted(appid_records.items()):
        related_app_ids = [
            candidate_id
            for candidate_id in appids_by_hltb_id[hltb_id]
            if candidate_id != app_id
        ]
        appid_record: list[Any] = [app_id, hltb_id, bucket]
        if related_app_ids:
            appid_record.append(related_app_ids)
        appid_shards[app_id % APPID_SHARD_COUNT].append(appid_record)

    appid_total_bytes = 0
    appid_output_dir = args.output / "appids"
    appid_output_dir.mkdir(parents=True, exist_ok=True)
    for shard_index, records in enumerate(appid_shards):
        appid_payload = {
            "v": APPID_SCHEMA_VERSION,
            "snapshot": APPID_SNAPSHOT_DATE,
            "hltb_snapshot": SNAPSHOT_DATE,
            "count": len(records),
            "records": records,
        }
        appid_content = json.dumps(
            appid_payload,
            ensure_ascii=False,
            separators=(",", ":"),
        ) + "\n"
        appid_file = appid_output_dir / f"{shard_index:02d}.json"
        appid_file.write_text(appid_content, encoding="utf-8")
        appid_total_bytes += appid_file.stat().st_size

    appid_manifest = {
        "v": APPID_SCHEMA_VERSION,
        "snapshot": APPID_SNAPSHOT_DATE,
        "hltb_snapshot": SNAPSHOT_DATE,
        "count": len(appid_records),
        "shard_count": APPID_SHARD_COUNT,
        "sharding": f"steam_appid % {APPID_SHARD_COUNT}",
        "record_schema": "[steam_appid, hltb_id, offline_title_shard_or_null, related_steam_appids?]",
        "multi_appid_hltb_groups": len(multi_appid_groups),
        "appids_in_multi_appid_groups": appids_in_multi_appid_groups,
        "online_only_mappings": online_only_mappings,
        "related_appid_order": "ascending_steam_appid",
        "sources": [
            {
                "repository": "leinstay/steamdb",
                "snapshot": APPID_SNAPSHOT_DATE,
                "license": "GPL-3.0",
                "fields": ["steam_appid", "hltb_url"],
                "archive_sha256": STEAMDB_ARCHIVE_SHA256,
                "source_rows": len(steamdb_rows),
            },
            {
                "repository": "jcdoll/hltb-millennium-plugin",
                "file": "backend/game_ids.lua",
                "license": "MIT",
                "source_rows": len(jcdoll_rows),
                "appid_conflicts_with_steamdb": len(conflicting_appids),
            },
            {
                "type": "manual_regional_steam_appid_mappings",
                "verification": "Steam store product pages + local HLTB snapshot",
                "records": len(manual_mapping_records),
            },
        ],
    }
    appid_manifest_file = args.output / "appids.json"
    appid_manifest_file.write_text(
        json.dumps(appid_manifest, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    print(f"AppID 映射：{len(appid_records):,} 条")
    print(f"共享 HLTB ID 的 AppID 组：{len(multi_appid_groups):,} 组，涉及 {appids_in_multi_appid_groups:,} 个 AppID")
    print(f"仅在线映射（无本地时长快照）：{online_only_mappings:,} 条")
    print(f"AppID 分片总大小：{appid_total_bytes:,} bytes")
    print(f"AppID 来源冲突：{len(conflicting_appids):,} 个（已排除）")

    oversized = [
        (bucket, size)
        for bucket, _, size in shard_stats
        if size > 500_000
    ]
    if oversized:
        print("\n注意：以下分片超过 500 KB：")
        for bucket, size in oversized:
            print(f"  {bucket}.json：{size:,} bytes")


if __name__ == "__main__":
    main()
