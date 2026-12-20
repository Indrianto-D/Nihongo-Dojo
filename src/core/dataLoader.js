/**
 * Cached Data Loader with Relative Paths (GitHub Pages compatible),
 * Indonesian Dictionary Enrichment, and Graceful Fallbacks.
 */

export function createDataLoader() {
  const cache = new Map();

  async function fetchJson(relativePath) {
    const res = await fetch(relativePath, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} loading ${relativePath}`);
    }
    return res.json();
  }

  async function loadModulesConfig() {
    if (cache.has('modules')) return cache.get('modules');
    const data = await fetchJson('./src/config/modules.json');
    data.sort((a, b) => (a.order || 99) - (b.order || 99));
    cache.set('modules', data);
    return data;
  }

  /**
   * Loads Kanji dataset and merges Indonesian meanings from:
   *  1. ./data/kanji_seed.json (rich Indonesian meanings + <ruby> example sentences)
   *  2. ./data/kanji_meanings_id.json (300+ verified N5/N4/Business/N3 Indonesian dictionary)
   */
  async function loadKanji() {
    if (cache.has('kanji')) return cache.get('kanji');

    const [seedList, idDict, joyoList] = await Promise.all([
      fetchJson('./data/kanji_seed.json').catch(() => []),
      fetchJson('./data/kanji_meanings_id.json').catch(() => ({})),
      fetchJson('./data/kanji_joyo.json').catch(() => null)
    ]);

    const seedMap = new Map((seedList || []).map((k) => [k.char, k]));
    const baseList = Array.isArray(joyoList) && joyoList.length > 0 ? joyoList : (seedList || []);
    const source = Array.isArray(joyoList) && joyoList.length > 0 ? 'joyo' : 'seed';

    const result = baseList.map((entry) => {
      const seed = seedMap.get(entry.char);
      const dictId = Array.isArray(idDict?.[entry.char]) ? idDict[entry.char] : [];
      const meanings_id = seed?.meanings_id?.length
        ? seed.meanings_id
        : (dictId.length ? dictId : (entry.meanings_id || []));

      return {
        ...entry,
        meanings_id,
        meanings_en: entry.meanings_en?.length ? entry.meanings_en : (seed?.meanings_en || []),
        tags: [...new Set([...(entry.tags || []), ...(seed?.tags || [])])],
        examples: seed?.examples?.length ? seed.examples : (entry.examples || []),
        mnemonic_id: seed?.mnemonic_id || entry.mnemonic_id || ''
      };
    });

    const payload = {
      items: result,
      source,
      total: result.length,
      enrichedCount: result.filter((k) => k.meanings_id?.length > 0).length
    };
    cache.set('kanji', payload);
    return payload;
  }

  async function loadGrammar() {
    if (cache.has('grammar')) return cache.get('grammar');
    try {
      const data = await fetchJson('./data/grammar_roadmap.json');
      cache.set('grammar', data);
      return data;
    } catch (err) {
      console.warn('[DataLoader] Grammar dataset not ready yet:', err.message);
      return [];
    }
  }

  async function loadBizScenarios() {
    if (cache.has('biz')) return cache.get('biz');
    try {
      const data = await fetchJson('./data/biz_scenarios.json');
      cache.set('biz', data);
      return data;
    } catch (err) {
      console.warn('[DataLoader] Business scenarios dataset not ready yet:', err.message);
      return [];
    }
  }

  async function loadReadingPassages() {
    if (cache.has('dokkai')) return cache.get('dokkai');
    try {
      const data = await fetchJson('./data/jlpt_reading_passages.json');
      cache.set('dokkai', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadRealJapanese() {
    if (cache.has('realjp')) return cache.get('realjp');
    try {
      const data = await fetchJson('./data/real_japanese.json');
      cache.set('realjp', data);
      return data;
    } catch {
      return { contractions: [], slang: [], fillers: [], drills: [] };
    }
  }

  async function loadRegisterSpectrum() {
    if (cache.has('spectrum')) return cache.get('spectrum');
    try {
      const data = await fetchJson('./data/register_spectrum.json');
      cache.set('spectrum', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadTypingSentences() {
    if (cache.has('typing')) return cache.get('typing');
    try {
      const data = await fetchJson('./data/typing_sentences.json');
      cache.set('typing', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadKanjiLookalikes() {
    if (cache.has('lookalikes')) return cache.get('lookalikes');
    try {
      const data = await fetchJson('./data/kanji_lookalikes.json');
      cache.set('lookalikes', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadParticles() {
    if (cache.has('particles')) return cache.get('particles');
    try {
      const data = await fetchJson('./data/particles_guide.json');
      cache.set('particles', data);
      return data;
    } catch {
      return { particles: [], contrasts: [], drills: [] };
    }
  }

  async function loadConjugations() {
    if (cache.has('conjugations')) return cache.get('conjugations');
    try {
      const data = await fetchJson('./data/conjugation_guide.json');
      cache.set('conjugations', data);
      return data;
    } catch {
      return { patterns: [], transitivePairs: [], drillVerbs: [] };
    }
  }

  async function loadOnomatopoeia() {
    if (cache.has('onomatopoeia')) return cache.get('onomatopoeia');
    try {
      const data = await fetchJson('./data/onomatopoeia.json');
      cache.set('onomatopoeia', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadCoreExpressions() {
    if (cache.has('coreExpressions')) return cache.get('coreExpressions');
    try {
      const data = await fetchJson('./data/core_expressions.json');
      cache.set('coreExpressions', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadMicroReaders() {
    if (cache.has('microReaders')) return cache.get('microReaders');
    try {
      const data = await fetchJson('./data/micro_readers.json');
      cache.set('microReaders', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadKanjiMnemonics() {
    if (cache.has('kanjiMnemonics')) return cache.get('kanjiMnemonics');
    try {
      const data = await fetchJson('./data/kanji_mnemonics.json');
      cache.set('kanjiMnemonics', data);
      return data;
    } catch {
      return {};
    }
  }

  async function loadKaiwaManifest() {
    if (cache.has('kaiwaManifest')) return cache.get('kaiwaManifest');
    try {
      const data = await fetchJson('./data/kaiwa/manifest.json');
      cache.set('kaiwaManifest', data);
      return data;
    } catch {
      return [];
    }
  }

  async function loadKaiwaPack(packId) {
    const key = `kaiwaPack:${packId}`;
    if (cache.has(key)) return cache.get(key);
    try {
      const data = await fetchJson(`./data/kaiwa/${encodeURIComponent(packId)}.json`);
      cache.set(key, data);
      return data;
    } catch {
      return [];
    }
  }

  function clearCache() {
    cache.clear();
  }

  return {
    loadModulesConfig,
    loadKanji,
    loadGrammar,
    loadBizScenarios,
    loadReadingPassages,
    loadRealJapanese,
    loadRegisterSpectrum,
    loadTypingSentences,
    loadKanjiLookalikes,
    loadParticles,
    loadConjugations,
    loadOnomatopoeia,
    loadCoreExpressions,
    loadMicroReaders,
    loadKanjiMnemonics,
    loadKaiwaManifest,
    loadKaiwaPack,
    clearCache
  };
}
