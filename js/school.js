// First-grade preparation data: niqqud signs, same-sound letters, syllable splits. Pure data (app + build tools).

// The signs of the niqqud chapter. v = the vowel sound id (see VOWELS), show = how the sign looks on a letter.
export const NIKUD = [
  { id: 'kamatz', name: 'קָמָץ', the: 'הַקָּמָץ', mark: 'ָ', v: 'a', color: '#E63956', desc: 'קָמָץ נִרְאֶה כְּמוֹ שֻׁלְחָן קָטָן, עִם רֶגֶל אַחַת. הוּא עוֹשֶׂה אָה.' },
  { id: 'patach', name: 'פַּתָּח', the: 'הַפַּתָּח', mark: 'ַ', v: 'a', color: '#F2780C', desc: 'פַּתָּח הוּא קַו יָשָׁר מִתַּחַת לָאוֹת. גַּם הוּא עוֹשֶׂה אָה.' },
  { id: 'hirik', name: 'חִירִיק', the: 'הַחִירִיק', mark: 'ִ', v: 'i', color: '#2F6FED', desc: 'חִירִיק הוּא נְקֻדָּה אַחַת מִתַּחַת לָאוֹת. הוּא עוֹשֶׂה אִי.' },
  { id: 'holam', name: 'חוֹלָם', the: 'הַחוֹלָם', mark: 'וֹ', v: 'o', color: '#2E9E5B', desc: 'חוֹלָם הוּא נְקֻדָּה אַחַת לְמַעְלָה. הוּא עוֹשֶׂה אוֹ.' },
  { id: 'shuruk', name: 'שׁוּרוּק', the: 'הַשּׁוּרוּק', mark: 'וּ', v: 'u', color: '#7B4FE0', desc: 'שׁוּרוּק הוּא וָו עִם נְקֻדָּה בָּאֶמְצַע. הוּא עוֹשֶׂה אוּ.' },
  { id: 'kubutz', name: 'קֻבּוּץ', the: 'הַקֻּבּוּץ', mark: 'ֻ', v: 'u', color: '#D63A9C', desc: 'קֻבּוּץ הוּא שָׁלוֹשׁ נְקֻדּוֹת בַּאֲלַכְסוֹן. גַּם הוּא עוֹשֶׂה אוּ.' },
  { id: 'segol', name: 'סֶגּוֹל', the: 'הַסֶּגּוֹל', mark: 'ֶ', v: 'e', color: '#0E9F94', desc: 'סֶגּוֹל הוּא שָׁלוֹשׁ נְקֻדּוֹת, כְּמוֹ אֶשְׁכּוֹל עֲנָבִים. הוּא עוֹשֶׂה אֶה.' },
  { id: 'tsere', name: 'צֵירֵי', the: 'הַצֵּירֵי', mark: 'ֵ', v: 'e', color: '#1B8FD0', desc: 'צֵירֵי הוּא שְׁתֵּי נְקֻדּוֹת, זוֹ לְיַד זוֹ. גַּם הוּא עוֹשֶׂה אֶה.' },
  { id: 'shva', name: 'שְׁוָא', the: 'הַשְּׁוָא', mark: 'ְ', v: null, color: '#4A5677', desc: 'שְׁוָא הוּא שְׁתֵּי נְקֻדּוֹת, זוֹ מֵעַל זוֹ. לִפְעָמִים הוּא שׁוֹתֵק.' },
];

// Consonant letter with the dot it needs for its teaching sound (בּ כּ פּ שׁ).
export function dotted(l) {
  if (['bet', 'kaf', 'pe'].includes(l.id)) return l.ch + 'ּ';
  if (l.id === 'shin') return l.ch + 'ׁ';
  return l.ch;
}

// Which sign sits on the first letter of a word, and which vowel sound it makes.
export function firstSign(on) {
  if (/וּ$/.test(on) && on.length > 2) return 'shuruk';
  if (/ֹ/.test(on)) return 'holam';
  const m = { 'ָ': 'kamatz', 'ַ': 'patach', 'ִ': 'hirik', 'ֻ': 'kubutz', 'ֶ': 'segol', 'ֵ': 'tsere', 'ְ': 'shva' };
  for (const k of Object.keys(m)) if (on.includes(k)) return m[k];
  return null;                                   // hataf vowels are not taught here
}

// Letters that share a sound (curriculum: אותיות הומופוניות).
export const SAME = [
  { a: 'tet', b: 'tav', snd: 's_tet' },
  { a: 'kaf', b: 'qof', snd: 's_qof' },
  { a: 'alef', b: 'ayin', snd: 's_alef' },
  { a: 'samekh', b: 'sin', snd: 's_samekh' },
];

// Words split into spoken syllables, by level (2, 3, 4 syllables).
const S = {
  kelev: 'כֶּ-לֶב', chatul: 'חָ-תוּל', balon: 'בָּ-לוֹן', limon: 'לִי-מוֹן', yeled: 'יֶ-לֶד', gamal: 'גָּ-מָל', kadur: 'כַּ-דוּר',
  dubi: 'דֻּ-בִּי', sefer: 'סֵ-פֶר', namer: 'נָ-מֵר', kipod: 'קִ-פּוֹד', robot: 'רוֹ-בּוֹט',
  banana: 'בָּ-נָ-נָה', gitara: 'גִּי-טָ-רָה', rakevet: 'רַ-כֶּ-בֶת', agala: 'עֲ-גָ-לָה', telefon: 'טֶ-לֶ-פוֹן', shokolad: 'שׁוֹ-קוֹ-לָד',
  otobus: 'אוֹ-טוֹ-בּוּס', chilazon: 'חִ-לָ-זוֹן', ananas: 'אֲ-נָ-נָס',
  hipopotam: 'הִי-פּוֹ-פּוֹ-טָם', helikopter: 'הֶ-לִי-קוֹפְּ-טֶר', ofanayim: 'אוֹ-פַ-נַ-יִם', veterinar: 'וֶ-טֶ-רִי-נָר', televizya: 'טֶ-לֶ-וִיזְ-יָה', dinozaur: 'דִּי-נוֹ-זָ-אוּר',
};
export const SYL = Object.entries(S).map(([id, t]) => ({ id, parts: t.split('-') }));

// Short words for "read the word" level 1.
export const SHORT = ['dag', 'yam', 'har', 'sus', 'kof', 'pil', 'lev', 'ner', 'tut', 'mits', 'tik', 'sal', 'kos', 'shum', 'ez', 'zer', 'etz', 'kaf'];
