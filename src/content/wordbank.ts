// The word bank is ~650 KB, so it is loaded on demand (its own JS chunk).
export type BankPos = 'noun' | 'verb' | 'adjective' | 'adverb';

export interface BankEntry {
  w: string;
  pos: BankPos;
  def: string;
  /** SCOWL size level: 20 = common, 35, 40, 50 = rarer. */
  freq: number;
  /** WordNet synonyms. A distractor must never be one of these. */
  syn?: string[];
}

let cache: Promise<BankEntry[]> | undefined;

export function loadWordBank(): Promise<BankEntry[]> {
  cache ??= import('./wordbank.json').then((m) => m.default as BankEntry[]);
  return cache;
}
