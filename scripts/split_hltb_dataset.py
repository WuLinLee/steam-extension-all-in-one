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

            # 数组字段顺序必须与脚本中的 HLTB_RECORD_INDEX 一致：
            # [id, name, year, pc, main, extra, completionist, votes]
            record = [
                game_id,
                name,
                release_year,
                is_pc,
                main_story,
                main_extra,
                completionist,
                all_styles_polled,
            ]
            buckets[get_bucket(name)].append(record)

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
