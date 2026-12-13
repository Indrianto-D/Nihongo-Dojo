---
name: build-dataset
description: Fetch, clean, and validate open-source Kanji (Kyoiku SD 1-6, Joyo SMP/SMA, JLPT N5-N1) datasets into static JSON files.
---

# Skill: Build Verified Dataset

1. Run `python3 scripts/fetch_kanji_dataset.py`.
2. Verify that `data/kanji_joyo.json` is generated, valid JSON, and contains fields matching `context/DATA_SCHEMA.md`.
3. Print dataset statistics (count per SD Grade 1–6, SMP/SMA Upper, and JLPT N5–N1) and log them in `context/PROGRESS_LOG.md`.
4. If network access is restricted, verify `data/kanji_seed.json` is intact and valid so the app runs seamlessly with zero errors.
