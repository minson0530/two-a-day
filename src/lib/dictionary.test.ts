import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  LookupError,
  WordNotFoundError,
  cleanMw,
  lookup,
  mwAudioUrl,
  mwSuggestions,
  parseFreeDict,
  parseMw,
} from './dictionary';

import learnersUbiquitous from './__fixtures__/learners-ubiquitous.json';
import learnersSet from './__fixtures__/learners-set.json';
import learnersRun from './__fixtures__/learners-run.json';
import learnersMisspelt from './__fixtures__/learners-ubiquitus.json';
import collegiateUbiquitous from './__fixtures__/collegiate-ubiquitous.json';
import collegiateSet from './__fixtures__/collegiate-set.json';
import collegiateRun from './__fixtures__/collegiate-run.json';
import collegiateMisspelt from './__fixtures__/collegiate-ubiquitus.json';
import freedictUbiquitous from './__fixtures__/freedict-ubiquitous.json';
import freedictSet from './__fixtures__/freedict-set.json';
import freedictRun from './__fixtures__/freedict-run.json';
import freedictMisspelt from './__fixtures__/freedict-ubiquitus.json';

// ---------------------------------------------------------------------------

describe('cleanMw', () => {
  it('drops a leading {bc} and formatting tokens', () => {
    expect(cleanMw('{bc}seeming to be seen {it}everywhere{/it} ')).toBe('seeming to be seen everywhere');
    expect(cleanMw('{wi}set{/wi} the {phrase}table{/phrase} {gloss}=lay{/gloss}')).toBe('set the table =lay');
  });

  it('turns an interior {bc} into a semicolon', () => {
    expect(cleanMw('{bc}existing everywhere at the same time {bc}constantly encountered')).toBe(
      'existing everywhere at the same time; constantly encountered',
    );
  });

  it('converts {ldquo}/{rdquo} to curly quotes', () => {
    expect(cleanMw('she said {ldquo}hi{rdquo}')).toBe('she said “hi”');
  });

  it('keeps the first field of link tokens', () => {
    expect(cleanMw('{sx|omnipresent||} and {a_link|widespread}')).toBe('omnipresent and widespread');
    expect(cleanMw('{d_link|ubiquity|ubiquity} {i_link|carpe diem|carpe diem}')).toBe('ubiquity carpe diem');
    expect(cleanMw('{et_link|ubi|ubi} {mat|run:1|} {dxt|set:1||2}')).toBe('ubi run:1 set:1');
  });

  it('removes cross-reference blocks entirely', () => {
    expect(cleanMw('to go down {dx}opposite {dxt|rise:1||5}{/dx}')).toBe('to go down');
    expect(cleanMw('{dx}see also {dxt|set:1||2 (above)}{/dx}')).toBe('');
  });

  it('strips unknown tokens and leading punctuation, keeps a leading parenthesis', () => {
    expect(cleanMw(' : ; {foo|bar}{sup}2{/sup} {p_br}text')).toBe('2 text');
    expect(cleanMw('{bc}(of a person) tired')).toBe('(of a person) tired');
  });
});

describe('mwAudioUrl', () => {
  const base = 'https://media.merriam-webster.com/audio/prons/en/us/mp3';
  it('picks the right subdirectory', () => {
    expect(mwAudioUrl('ubiqui03')).toBe(`${base}/u/ubiqui03.mp3`);
    expect(mwAudioUrl('bixgro01')).toBe(`${base}/bix/bixgro01.mp3`);
    expect(mwAudioUrl('ggwhat01')).toBe(`${base}/gg/ggwhat01.mp3`);
    expect(mwAudioUrl('3d000001')).toBe(`${base}/number/3d000001.mp3`);
    expect(mwAudioUrl('_ab00001')).toBe(`${base}/number/_ab00001.mp3`);
  });
});

describe('mwSuggestions', () => {
  it('returns the spelling suggestions for a misspelling', () => {
    expect(mwSuggestions(learnersMisspelt)).toContain('ubiquitous');
    expect(mwSuggestions(collegiateMisspelt)[0]).toBe('ubiquitous');
  });
  it('returns [] for a normal response', () => {
    expect(mwSuggestions(learnersSet)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------

describe('parseMw: Learner’s', () => {
  it('parses ubiquitous: headword, IPA, audio, definition and examples', () => {
    expect(parseMw(learnersUbiquitous, 'ubiquitous', 'mw-learners')).toEqual([
      {
        headword: 'ubiquitous',
        ipa: 'juˈbɪkwətəs',
        audio: 'https://media.merriam-webster.com/audio/prons/en/us/mp3/u/ubiqui03.mp3',
        source: 'mw-learners',
        senses: [
          {
            pos: 'adjective',
            def: 'seeming to be seen everywhere',
            ex: ['ubiquitous celebrities', "The company's advertisements are ubiquitous."],
          },
        ],
      },
    ]);
  });

  it('matches case-insensitively and with surrounding spaces', () => {
    expect(parseMw(learnersUbiquitous, '  Ubiquitous ', 'mw-learners')).toHaveLength(1);
  });

  it('keeps at most 3 entries, id matches first (not "straight", whose stems include "set")', () => {
    const entries = parseMw(learnersSet, 'set', 'mw-learners');
    expect(entries.map((e) => [e.headword, e.senses[0]!.pos])).toEqual([
      ['set', 'verb'],
      ['set', 'noun'],
      ['set', 'adjective'],
    ]);
  });

  it('walks every sense and caps examples at 2', () => {
    const [verb] = parseMw(learnersSet, 'set', 'mw-learners');
    expect(verb!.senses.length).toBeGreaterThan(15);
    expect(verb!.senses[0]).toEqual({
      pos: 'verb',
      def: 'to put (something) in a place or position',
      ex: ['Set your books (down) on the table.', 'We need to set some extra chairs around the table.'],
    });
    for (const s of verb!.senses) {
      expect(s.def).not.toBe('');
      expect(s.ex.length).toBeLessThanOrEqual(2);
    }
  });

  it('appends usage notes (uns) the way MW shortdef does', () => {
    const [verb] = parseMw(learnersSet, 'set', 'mw-learners');
    expect(verb!.senses[1]!.def).toBe('to put (something) into the surface of something —often used as (be) set');
  });

  it('turns an interior {bc} into "; "', () => {
    const [verb] = parseMw(learnersSet, 'set', 'mw-learners');
    expect(verb!.senses.map((s) => s.def)).toContain(
      'to make (something) ready to be used; to put (something) in a position to be used',
    );
  });

  it('leaves no markup in any definition or example', () => {
    const all = [
      ...parseMw(learnersSet, 'set', 'mw-learners'),
      ...parseMw(learnersRun, 'run', 'mw-learners'),
      ...parseMw(collegiateSet, 'set', 'mw-collegiate'),
      ...parseMw(collegiateRun, 'run', 'mw-collegiate'),
    ].flatMap((e) => e.senses.flatMap((s) => [s.def, ...s.ex]));
    expect(all.length).toBeGreaterThan(300);
    for (const t of all) {
      expect(t).not.toMatch(/[{}]/);
      expect(t).not.toMatch(/^[\s;:,.]/);
      expect(t).not.toMatch(/\s;/);
      expect(t.trim()).toBe(t);
    }
  });

  it('parses run into verb and noun', () => {
    const entries = parseMw(learnersRun, 'run', 'mw-learners');
    expect(entries.map((e) => e.senses[0]!.pos)).toEqual(['verb', 'noun']);
  });

  it('returns [] for suggestions or a word that is not in the response', () => {
    expect(parseMw(learnersMisspelt, 'ubiquitus', 'mw-learners')).toEqual([]);
    expect(parseMw(learnersSet, 'ubiquitous', 'mw-learners')).toEqual([]);
    expect(parseMw({ not: 'an array' }, 'set', 'mw-learners')).toEqual([]);
  });

  it('matches a word through meta.stems', () => {
    expect(parseMw(learnersUbiquitous, 'ubiquitously', 'mw-learners')).toHaveLength(1);
  });
});

describe('parseMw: Collegiate', () => {
  it('uses MW notation for the pronunciation and joins {bc} parts', () => {
    const [entry] = parseMw(collegiateUbiquitous, 'ubiquitous', 'mw-collegiate');
    expect(entry!.ipa).toBe('yü-ˈbi-kwə-təs');
    expect(entry!.source).toBe('mw-collegiate');
    expect(entry!.senses[0]!.def).toBe(
      'existing or being everywhere at the same time; constantly encountered; widespread',
    );
    expect(entry!.senses[0]!.ex).toEqual(['a ubiquitous fashion', "The company's ads are ubiquitous."]);
  });

  it('parses run (pseq, bs and sdsense included) into 3 entries', () => {
    const entries = parseMw(collegiateRun, 'run', 'mw-collegiate');
    expect(entries.map((e) => e.senses[0]!.pos)).toEqual(['verb', 'noun', 'adjective']);
    expect(entries[0]!.senses.length).toBeGreaterThan(50);
  });

  it('includes divided senses ("also …")', () => {
    const defs = parseMw(collegiateSet, 'set', 'mw-collegiate').flatMap((e) => e.senses.map((s) => s.def));
    expect(defs.some((d) => d.includes('; also: '))).toBe(true);
  });

  it('falls back to shortdef when def is missing', () => {
    const data = [{ meta: { id: 'zork:1', stems: ['zork'] }, hwi: { hw: 'zork' }, fl: 'noun', shortdef: ['a {it}made-up{/it} thing'] }];
    expect(parseMw(data, 'zork', 'mw-collegiate')).toEqual([
      { headword: 'zork', source: 'mw-collegiate', senses: [{ pos: 'noun', def: 'a made-up thing', ex: [] }] },
    ]);
  });
});

describe('parseFreeDict', () => {
  it('parses ubiquitous', () => {
    const [entry] = parseFreeDict(freedictUbiquitous);
    expect(entry).toMatchObject({
      headword: 'ubiquitous',
      ipa: '/juːˈbɪk.wə.təs/',
      audio: 'https://api.dictionaryapi.dev/media/pronunciations/en/ubiquitous-au.mp3',
      source: 'freedict',
    });
    expect(entry!.senses[0]).toEqual({
      pos: 'adjective',
      def: 'Being everywhere at once: omnipresent.',
      ex: ['To Hindus, Jews, Christians, and Muslims, God is ubiquitous.'],
    });
  });

  it('keeps each part of speech and at most 3 entries', () => {
    expect(parseFreeDict(freedictSet)).toHaveLength(3);
    const [run] = parseFreeDict(freedictRun);
    expect(new Set(run!.senses.map((s) => s.pos))).toEqual(new Set(['verb', 'noun', 'adjective']));
  });

  it('uses phonetics[].text when phonetic is missing and only https audio', () => {
    const [e] = parseFreeDict([
      {
        word: 'x',
        phonetics: [{ text: '/eks/', audio: '' }, { audio: 'http://insecure.mp3' }, { audio: 'https://ok.mp3' }],
        meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'a letter' }] }],
      },
    ]);
    expect(e).toMatchObject({ ipa: '/eks/', audio: 'https://ok.mp3' });
  });

  it('returns [] for the not-found object', () => {
    expect(parseFreeDict(freedictMisspelt)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// lookup(): fetch is stubbed with fixtures; tests never touch the network.

type Route = { match: RegExp; status?: number; body: unknown } | { match: RegExp; error: true };

function stubFetch(routes: Route[]) {
  const calls: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      calls.push(url);
      const r = routes.find((x) => x.match.test(url));
      if (!r) throw new Error(`unexpected fetch ${url}`);
      if ('error' in r) throw new TypeError('Failed to fetch');
      return new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body), { status: r.status ?? 200 });
    }),
  );
  return calls;
}

describe('lookup', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const withKeys = () => {
    vi.stubEnv('VITE_MW_LEARNERS_KEY', 'test-learners');
    vi.stubEnv('VITE_MW_COLLEGIATE_KEY', 'test-collegiate');
  };

  it('returns Learner’s results when available', async () => {
    withKeys();
    const calls = stubFetch([{ match: /learners/, body: learnersUbiquitous }]);
    const entries = await lookup('Ubiquitous');
    expect(entries[0]!.source).toBe('mw-learners');
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('/learners/json/ubiquitous?key=test-learners');
  });

  it('falls back to Collegiate, then the Free Dictionary', async () => {
    withKeys();
    stubFetch([
      { match: /learners/, body: [] },
      { match: /collegiate/, body: collegiateUbiquitous },
    ]);
    expect((await lookup('ubiquitous'))[0]!.source).toBe('mw-collegiate');

    stubFetch([
      { match: /learners/, error: true },
      { match: /collegiate/, body: 'Invalid API key. Not subscribed for this reference.' },
      { match: /dictionaryapi\.dev/, body: freedictUbiquitous },
    ]);
    expect((await lookup('ubiquitous'))[0]!.source).toBe('freedict');
  });

  it('skips MW when keys are missing', async () => {
    vi.stubEnv('VITE_MW_LEARNERS_KEY', '');
    vi.stubEnv('VITE_MW_COLLEGIATE_KEY', '');
    const calls = stubFetch([{ match: /dictionaryapi\.dev/, body: freedictSet }]);
    await lookup('set');
    expect(calls).toHaveLength(1);
  });

  it('throws WordNotFoundError with MW suggestions for a misspelling', async () => {
    withKeys();
    stubFetch([
      { match: /learners/, body: learnersMisspelt },
      { match: /collegiate/, body: collegiateMisspelt },
      { match: /dictionaryapi\.dev/, status: 404, body: freedictMisspelt },
    ]);
    const err = await lookup('ubiquitus').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(WordNotFoundError);
    expect((err as WordNotFoundError).suggestions).toContain('ubiquitous');
    expect((err as WordNotFoundError).suggestions.length).toBeLessThanOrEqual(8);
  });

  it('throws LookupError when nothing responds', async () => {
    withKeys();
    stubFetch([{ match: /./, error: true }]);
    await expect(lookup('set')).rejects.toBeInstanceOf(LookupError);
  });
});
