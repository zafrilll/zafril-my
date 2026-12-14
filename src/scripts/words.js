/**
 * Word list for the welcome challenge.
 *
 * Rules for entries: lowercase, 4-8 characters, all characters comfortably
 * typeable on a phone keyboard, and no look-alike pairs (l/1, o/0, i/1) so a
 * visitor cannot fail for a reason unrelated to the word itself.
 */
const WORDS = [
  'fuji',
  'glacier',
  'kernel',
  'daemon',
  'ubuntu',
  'shell',
  'summit',
  'tundra',
  'lattice',
  'shatter',
  'prism',
  'frost',
  'aurora',
  'cobalt',
  'harbor',
  'quartz',
  'orbit',
  'pixel',
  'radius',
  'signal',
  'vector',
  'zenith',
  'ember',
  'ridge',
];

/**
 * Uniformly pick a word using rejection sampling, so no entry is favoured by
 * the modulo of a 32-bit value.
 */
export function pickWord() {
  const buffer = new Uint32Array(1);
  const range = Math.floor(0x100000000 / WORDS.length) * WORDS.length;
  let value;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= range);
  return WORDS[value % WORDS.length];
}
