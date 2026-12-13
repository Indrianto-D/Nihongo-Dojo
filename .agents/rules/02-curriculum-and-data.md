---
trigger: model_decision
description: Rules for Japanese curriculum alignment (Kyoiku SD 1-6, Joyo SMP/SMA, JLPT N5-N1, Textbooks) and dataset integrity.
---

# Curriculum & Data Integrity Rules

1. **Accurate Kanji Taxonomy:**
   - **SD (Kyōiku Kanji, Grades 1–6):** Total 1,026 kanji (G1: 80, G2: 160, G3: 200, G4: 202, G5: 193, G6: 191).
   - **SMP/SMA (Secondary Jōyō Kanji, Grade 8 / Upper):** 1,110 additional kanji (total 2,136 official Jōyō Kanji).
   - **JLPT Mapping:** N5 (~80–100 kanji), N4 (~170–300 cumulative), N3 (~650 cumulative), N2 (~1,000 cumulative), N1 (~2,000+ cumulative).
2. **Textbook Alignment:**
   - Tag grammar & study roadmaps with textbook references:
     - Beginner (N5–N4): *Minna no Nihongo I & II* (workplace/adult-oriented), *Genki I & II* (self-study friendly).
     - Intermediate–Advanced (N3–N1): *Nihongo Sō-Matome* (weekly bite-sized units), *Shin Kanzen Master* (exam-rigorous nuance drills).
   - Do NOT copy copyrighted textbook paragraphs verbatim. Use original example sentences and structural topic/grammar-point mappings only.
3. **No Hallucinated Mass Data:**
   - Run `python3 scripts/fetch_kanji_dataset.py` to generate `data/kanji_joyo.json` from open-source KANJIDIC2/MIT JSON sources.
   - If internet access is unavailable during a sandboxed run, build a strictly verified `data/kanji_seed.json` (minimum 60 accurate kanji spanning G1–G6, SMP/SMA, and Business core) and document clearly in `PROGRESS_LOG.md` that the user can run `/build-dataset` to populate all 2,136 kanji.
4. **Indonesian & English Explanations:**
   - UI labels and explanations should default to **Bahasa Indonesia** (clean, natural phrasing) with accurate Japanese text and furigana.
