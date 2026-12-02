// Tiny stemmer: good enough to tell that "ubiquity" and "ubiquitously" are
// forms of "ubiquitous", and to blank inflected forms in example sentences.

const SUFFIXES = [
  'ousness', 'iveness', 'fulness', 'ization', 'isation', 'ational',
  'ically', 'ously', 'ively', 'ation', 'ition', 'ments', 'ities', 'ness',
  'ment', 'ings', 'able', 'ible', 'less', 'ship', 'ious', 'eous', 'ical',
  'ally', 'ance', 'ence', 'tion', 'sion', 'ity', 'ous', 'ive', 'ing',
  'ful', 'ism', 'ist', 'ize', 'ise', 'ify', 'ied', 'ies', 'ers', 'est',
  'ly', 'ed', 'er', 'es', 'al', 'ic', 'y', 's', 'e',
];

/** The word with its longest known suffix removed, keeping at least 3 letters. */
export function stem(word: string): string {
  const w = word.toLowerCase().trim();
  for (const suf of SUFFIXES) {
    if (w.endsWith(suf) && w.length - suf.length >= 3) return w.slice(0, -suf.length);
  }
  return w;
}

/** True when a and b look like forms of the same word. */
export function sameStem(a: string, b: string): boolean {
  const x = a.toLowerCase().trim();
  const y = b.toLowerCase().trim();
  if (x === y) return true;
  return y.startsWith(stem(x)) || x.startsWith(stem(y));
}
