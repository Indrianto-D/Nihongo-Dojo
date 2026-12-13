#!/usr/bin/env python3
"""
ETL Script: Fetch verified open-source Joyo/Kyoiku/JLPT Kanji dataset
Source: davidluzgouveia/kanji-data (MIT License, derived from KANJIDIC2 & Jonathan Waller JLPT lists)
Output: data/kanji_joyo.json formatted to match context/DATA_SCHEMA.md
"""

import json
import urllib.request
from pathlib import Path

SOURCE_URL = "https://raw.githubusercontent.com/davidluzgouveia/kanji-data/master/kanji-jouyou.json"
OUT_PATH = Path("data/kanji_joyo.json")

# Common high-frequency business kanji tags for quick filtering
BUSINESS_KANJI = set(
    "報連相確認承認予定締切対応改善原因提出依頼連絡会議資料部長課長社長"
    "業務進捗遅延謝罪了解承知拝見伺申参致願査検品質製造管理安全効率"
    "顧客取引契約見積請求納品出荷在庫計画目標達成評価修正調整検討"
)

def map_school_tier(grade):
    if isinstance(grade, int) and 1 <= grade <= 6:
        return f"SD-{grade}"
    return "SMP-SMA"

def map_jlpt(jlpt_new):
    if jlpt_new in (1, 2, 3, 4, 5):
        return f"N{jlpt_new}"
    return "N1"

def main():
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    print(f"Fetching Joyo Kanji dataset from {SOURCE_URL} ...")
    req = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "NihongoDojo-ETL/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw = json.loads(resp.read().decode("utf-8"))

    normalized = []
    stats_school = {}
    stats_jlpt = {}

    for char, info in raw.items():
        grade = info.get("grade")
        school_tier = map_school_tier(grade)
        jlpt = map_jlpt(info.get("jlpt_new"))

        tags = []
        if char in BUSINESS_KANJI:
            tags.append("business")

        entry = {
            "char": char,
            "grade": grade if isinstance(grade, int) else 8,
            "school_tier": school_tier,
            "jlpt": jlpt,
            "strokes": info.get("strokes", 0),
            "onyomi": info.get("readings_on", []),
            "kunyomi": info.get("readings_kun", []),
            "meanings_id": [],  # UI falls back cleanly to meanings_en if Indonesian not yet enriched
            "meanings_en": info.get("meanings", []),
            "tags": tags,
            "examples": []
        }
        normalized.append(entry)
        stats_school[school_tier] = stats_school.get(school_tier, 0) + 1
        stats_jlpt[jlpt] = stats_jlpt.get(jlpt, 0) + 1

    # Sort by grade then stroke count for clean progression
    normalized.sort(key=lambda x: (x["grade"], x["strokes"]))

    OUT_PATH.write_text(json.dumps(normalized, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(normalized)} Joyo Kanji to {OUT_PATH}")
    print("Breakdown by School Tier:", dict(sorted(stats_school.items())))
    print("Breakdown by JLPT:", dict(sorted(stats_jlpt.items(), reverse=True)))

if __name__ == "__main__":
    main()
