# Data Schemas (JSON Contracts)

## 1. Kanji Entry (`data/kanji_joyo.json` & `data/kanji_seed.json`)
```json
{
  "char": "確",
  "grade": 5,
  "school_tier": "SD-5",
  "jlpt": "N3",
  "strokes": 15,
  "onyomi": ["カク"],
  "kunyomi": ["たし.か", "たし.かめる"],
  "meanings_id": ["pasti", "konfirmasi", "memastikan"],
  "meanings_en": ["assurance", "firm", "confirm"],
  "tags": ["business", "horenso"],
  "examples": [
    {
      "word": "確認",
      "reading": "かくにん",
      "ruby": "<ruby>確認<rt>かくにん</rt></ruby>",
      "meaning_id": "konfirmasi / pengecekan",
      "sentence_ruby": "スケジュールをご<ruby>確認<rt>かくにん</rt></ruby>ください。",
      "sentence_id": "Mohon periksa jadwalnya."
    }
  ]
}
```
*Mapping rule for `school_tier`:* `grade 1..6` → `"SD-1"`..`"SD-6"`, `grade 8` (or null Joyo secondary) → `"SMP-SMA"`.

## 2. Business Scenario (`data/biz_scenarios.json`)
```json
{
  "id": "biz-horenso-01",
  "category": "horenso",
  "difficulty": "N4-N3",
  "register_target": "kenjougo",
  "title_id": "Melaporkan Keterlambatan Progres ke Atasan",
  "context_id": "Laporan mingguan Anda terlambat 2 jam karena masih menunggu data dari tim produksi. Anda menghadap manajer (Tanaka-buchou).",
  "npc_role": "Tanaka-buchou (Manajer)",
  "npc_line_ruby": "あ、ちょうどよかった。<ruby>週次<rt>しゅうじ</rt></ruby><ruby>報告<rt>ほうこく</rt></ruby>はもう<ruby>終<rt>お</rt></ruby>わった？",
  "npc_line_id": "Oh, pas sekali. Laporan mingguannya sudah selesai?",
  "choices": [
    {
      "id": "a",
      "text_ruby": "すみません、まだです。データ待ちです。",
      "politeness": "too_casual",
      "score": 40,
      "feedback_id": "Terlalu singkat dan kurang sopan untuk atasan. Tidak menyebutkan estimasi waktu selesai."
    },
    {
      "id": "b",
      "text_ruby": "<ruby>申<rt>もう</rt></ruby>し<ruby>訳<rt>わけ</rt></ruby>ございません。<ruby>現在<rt>げんざい</rt></ruby>データ<ruby>確認中<rt>かくにんちゅう</rt></ruby>でして、15<ruby>時<rt>じ</rt></ruby>までに<ruby>提出<rt>ていしゅつ</rt></ruby>いたします。",
      "politeness": "optimal",
      "score": 100,
      "feedback_id": "Tepat! Menggunakan Kenjōgo (申し訳ございません / 提出いたします), menjelaskan status, dan memberi estimasi waktu jelas."
    }
  ],
  "key_vocab": ["申し訳ございません", "確認中", "提出いたします"]
}
```

## 3. Grammar & Textbook Unit (`data/grammar_roadmap.json`)
```json
{
  "id": "g-n4-01",
  "jlpt": "N4",
  "textbook_ref": ["Minna no Nihongo II - Ch. 30", "Genki II - Ch. 15"],
  "pattern": "〜ておく",
  "meaning_id": "Melakukan sesuatu terlebih dahulu sebagai persiapan",
  "nuance_id": "Berbeda dengan 〜てある (menekankan hasil keadaan), 〜ておく menekankan aksi persiapan sebelum kejadian.",
  "examples": [
    {
      "ruby": "<ruby>会議<rt>かいぎ</rt></ruby>の<ruby>前<rt>まえ</rt></ruby>に<ruby>資料<rt>しりょう</rt></ruby>を<ruby>準備<rt>じゅんび</rt></ruby>しておきます。",
      "id": "Saya akan menyiapkan dokumen terlebih dahulu sebelum rapat."
    }
  ],
  "mini_quiz": {
    "question_ruby": "<ruby>出張<rt>しゅっちょう</rt></ruby>の<ruby>前<rt>まえ</rt></ruby>にホテルを<ruby>予約<rt>よやく</rt></ruby>して（　　）ください。",
    "options": ["おいて", "あって", "しまって", "みて"],
    "answer_index": 0,
    "explanation_id": "Memesan hotel sebelum dinas adalah tindakan persiapan → 〜ておく (bentuk て: おいて)."
  }
}
```

## 4. LocalStorage State (`nihongo_dojo_v1`)
```json
{
  "version": 1,
  "profile": {
    "xp": 0,
    "level": 1,
    "streak": 0,
    "lastActiveDate": null,
    "dailyXp": 0,
    "dailyXpGoal": 100,
    "activityLog": {}
  },
  "preferences": {
    "activeTrack": "jlpt",
    "furiganaMode": "hover",
    "theme": "light",
    "enabledModules": ["dashboard", "kanji-dojo", "quiz-arena", "biz-sim", "curriculum", "settings"],
    "geminiApiKey": ""
  },
  "srs": {},
  "completedGrammar": [],
  "completedScenarios": [],
  "dailyQuests": { "date": null, "items": [] }
}
```


---

## 5. Wave 2 Schemas (Phases 7–11)

### 5.1 Indonesian Kanji Dictionary (`data/kanji_meanings_id.json`)
```json
{
  "一": ["satu"],
  "確": ["pasti", "konfirmasi", "memastikan"]
}
```

### 5.2 Offline KanjiVG Stroke Fallback (`data/kanjivg_fallback.json`)
```json
{
  "一": ["M11,54.25c3.19,0.62,6.25,0.75,9.73,0.5..."]
}
```

### 5.3 JLPT Reading Passages (`data/jlpt_reading_passages.json`)
```json
{
  "id": "dokkai-n5-01",
  "jlpt": "N5",
  "title_id": "Jadwal Harian di Kantor Baru",
  "passage_ruby": "<ruby>毎日<rt>まいにち</rt></ruby>...",
  "questions": [
    {
      "question_ruby": "...",
      "options": ["...", "...", "...", "..."],
      "answer_index": 0,
      "explanation_id": "..."
    }
  ]
}
```

### 5.4 Real Nihongo (`data/real_japanese.json`)
```json
{
  "contractions": [
    {
      "id": "rn-c-01",
      "textbook_ruby": "〜ている",
      "casual_ruby": "〜てる",
      "meaning_id": "Sedang melakukan ~",
      "example_textbook_ruby": "...",
      "example_casual_ruby": "...",
      "example_id": "...",
      "note_id": "..."
    }
  ],
  "slang": [
    {
      "id": "rn-s-01",
      "term": "やばい",
      "reading": "やばい",
      "safety": "friend_only",
      "safety_label": "Aman ke Teman",
      "meaning_id": "Keren banget / gawat / parah (tergantung konteks)",
      "nuance_id": "...",
      "example_ruby": "...",
      "example_id": "..."
    }
  ],
  "fillers": [
    {
      "id": "rn-f-01",
      "term": "なんか",
      "role_id": "Pengisi jeda / memperhalus pernyataan ('kayaknya / semacam')",
      "example_ruby": "...",
      "example_id": "...",
      "nuance_id": "..."
    }
  ],
  "drills": [
    {
      "id": "rn-d-01",
      "mode": "to_casual",
      "prompt_id": "Ubah kalimat kaku ini menjadi obrolan santai ke teman akrab:",
      "source_ruby": "...",
      "options": ["...", "...", "...", "..."],
      "answer_index": 1,
      "explanation_id": "..."
    }
  ]
}
```

### 5.5 Wave 2 Store Additions (`nihongo_dojo_v1`)
- `preferences.meaningLanguage`: `"id"` | `"en"` | `"both"` (default `"id"`)
- `preferences.kanjiFont`: `"noto-sans"` | `"shippori-mincho"` | `"klee-one"` | `"zen-kurenaido"` | `"yuji-syuku"` | `"zen-maru"` (default `"shippori-mincho"`)
- `preferences.randomFontMode`: `boolean` (default `false`)
- `highScores`: `{ shodoRush: 0, kanjiDefense: 0 }`
