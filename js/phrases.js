// Every spoken line in the app. Keys map 1:1 to audio files in /audio (voice pack)
// and to parent recordings. Lines are written gender-neutral where Hebrew allows
// ("let's…" / impersonal plural); the few gendered praises have _m / _f variants.
import { LETTERS } from './data.js';

export const PHRASES = {
  hello: 'שָׁלוֹם! אֲנִי אוֹתִי.',
  missed: 'הִתְגַּעְגַּעְתִּי!',
  letsLearn: 'נִלְמַד אוֹתִיּוֹת בְּיַחַד?',
  pickOnMap: 'בּוֹחֲרִים אוֹת בַּמַּסְלוּל',
  newLetter: 'נַכִּיר אוֹת חֲדָשָׁה!',
  tapLetter: 'לוֹחֲצִים עַל הָאוֹת וְשׁוֹמְעִים',
  sayAloud: 'עַכְשָׁו בְּקוֹל רָם!',
  tapPictures: 'לוֹחֲצִים עַל כָּל תְּמוּנָה וּמַקְשִׁיבִים לַצְּלִיל הָרִאשׁוֹן',
  tapPicturesEnd: 'לוֹחֲצִים עַל כָּל תְּמוּנָה וּמַקְשִׁיבִים לַסּוֹף שֶׁל הַמִּלָּה',
  letsWrite: 'עַכְשָׁו נִכְתֹּב!',
  startGreen: 'מַתְחִילִים בַּנְּקֻדָּה הַיְּרֻקָּה וְהוֹלְכִים עִם הַחֵץ',
  oneMore: 'עוֹד פַּעַם!',
  withoutHelp: 'וְעַכְשָׁו בְּלִי עֶזְרָה!',
  findAll: 'מוֹצְאִים אֶת כָּל הָאוֹתִיּוֹת הָאֵלֶּה',
  doneLetter: 'סִיַּמְנוּ אֶת הָאוֹת!',
  newSticker: 'הִנֵּה מַדְבֵּקָה חֲדָשָׁה לָאַלְבּוֹם!',
  tryAgain: 'כִּמְעַט! נְנַסֶּה שׁוּב',
  thisIs: 'זֹאת הָאוֹת',
  listen: 'מַקְשִׁיבִים טוֹב',
  good1: 'כָּל הַכָּבוֹד!',
  good2: 'מְצֻיָּן!',
  good3: 'יוֹפִי!',
  good4: 'נֶהְדָּר!',
  good5: 'בְּדִיּוּק!',
  good6: 'אֵיזֶה יֹפִי!',
  good7: 'יֵשׁ!',
  // Process praise (praise the action, not the child) – per research on young children's motivation.
  pFound: 'בְּדִיּוּק! זֹאת הָאוֹת!',
  pSound: 'נָכוֹן! שׁוֹמְעִים אֶת הַצְּלִיל!',
  pWrite: 'אֵיזֶה קַו יָפֶה!',
  pListen: 'אֵיזוֹ הַקְשָׁבָה טוֹבָה!',
  pTried: 'נִסִּינוּ שׁוּב, וְהִצְלַחְנוּ!',
  pWrote: 'כָּתַבְנוּ אֶת הָאוֹת!',
  warmup: 'קֹדֶם נְחַמֵּם אֶת הָאָזְנַיִם!',
  tapDots: 'לוֹחֲצִים עַל הַנְּקֻדּוֹת לְפִי הַסֵּדֶר',
  together: 'בּוֹאוּ נַעֲשֶׂה אֶת זֶה יַחַד',
  chapterDone: 'סִיַּמְנוּ שָׁלָב שָׁלֵם! יֵשׁ הַפְתָּעָה!',
  surprise: 'הַפְתָּעָה! מַדְבֵּקָה מְיֻחֶדֶת!',
  goodbye: 'עָבַדְנוּ יָפֶה הַיּוֹם. אֶפְשָׁר לְשַׂחֵק, אוֹ לְהִפָּגֵשׁ מָחָר!',
  free: 'מְשַׂחֲקִים חָפְשִׁי עִם הַמַּדְבֵּקוֹת',
  letsPlay: 'נְשַׂחֵק?',
  balloons: 'פּוֹצְצִים רַק בָּלוֹנִים עִם הָאוֹת',
  basket: 'אוֹסְפִים לַסַּל רַק דְּבָרִים שֶׁמַּתְחִילִים בָּאוֹת',
  memory: 'מוֹצְאִים זוּגוֹת: אוֹת וּתְמוּנָה שֶׁמַּתְחִילָה בָּהּ',
  whichLetter: 'אֵיזוֹ אוֹת שָׁמַעְנוּ?',
  twins: 'אוֹתִיּוֹת תְּאוֹמוֹת! מַקְשִׁיבִים וּבוֹחֲרִים',
  gameDone: 'אֵיזֶה מִשְׂחָק! קִבַּלְנוּ כּוֹכָבִים',
  tired: 'אוֹתִי קְצָת עָיֵף. נִפָּגֵשׁ מָחָר!',
  unlocked: 'נִפְתְּחָה אוֹת חֲדָשָׁה בַּמַּסְלוּל!',
  closet: 'בּוֹחֲרִים לְאוֹתִי מַשֶּׁהוּ יָפֶה',
  locked: 'אֶת זֶה פּוֹתְחִים כְּשֶׁמְּסַיְּמִים עוֹד שָׁלָב בַּמַּסְלוּל',
  album: 'הָאַלְבּוֹם שֶׁל הַמַּדְבֵּקוֹת',
  finalIntro: 'בְּסוֹף מִלָּה, הָאוֹת מִשְׁתַּנָּה!',
  syllables: 'מְחַבְּרִים אוֹת וְנִקּוּד, וְקוֹרְאִים!',
  trainQ: 'אֵיזוֹ אוֹת חֲסֵרָה בָּרַכֶּבֶת?',
  clapQ: 'מוֹחֲאִים כַּף לְכָל חֵלֶק בַּמִּלָּה',
  rhymeQ: 'מָה מִתְחָרֵז עִם',
  lastQ: 'בְּאֵיזוֹ אוֹת נִגְמֶרֶת הַמִּלָּה',
  readQ: 'מָה שָׁמַעְנוּ? בּוֹחֲרִים אֶת מָה שֶׁכָּתוּב',
  nameWrite: 'כּוֹתְבִים אֶת הַשֵּׁם שֶׁלִּי!',
  nameDone: 'כָּתַבְנוּ אֶת כָּל הַשֵּׁם! אֵיזֶה יֹפִי!',
  nameNone: 'צָרִיךְ שֶׁאַבָּא אוֹ אִמָּא יִכְתְּבוּ אֶת הַשֵּׁם בְּאֵזוֹר הַהוֹרִים',
  memoryDone: 'מָצָאנוּ אֶת כָּל הַזּוּגוֹת!',
  count1: 'אַחַת', count2: 'שְׁתַּיִם', count3: 'שָׁלוֹשׁ', count4: 'אַרְבַּע',
};

// Per-letter lines.
export function letterLines(l) {
  const out = {
    [`n_${l.id}`]: l.name,
    [`i_${l.id}`]: `זֹאת הָאוֹת ${l.name}`,
    [`wh_${l.id}`]: `אֵיפֹה הָאוֹת ${l.name}?`,
  };
  if (l.final) {
    out[`ss_${l.id}`] = `${l.name} בָּאָה רַק בְּסוֹף הַמִּלָּה`;
    out[`q_${l.id}`] = `אֵיזוֹ מִלָּה נִגְמֶרֶת בָּאוֹת ${l.name}?`;
  } else {
    out[`s_${l.id}`] = l.snd;
    out[`ss_${l.id}`] = `${l.name} עוֹשָׂה ${l.snd}`;
    out[`q_${l.id}`] = `מָה מַתְחִיל בָּאוֹת ${l.name}?`;
    out[`wl_${l.id}`] = `אֵיזוֹ אוֹת עוֹשָׂה ${l.snd}?`;
  }
  for (const w of l.words) {
    out[`w_${w.id}`] = w.w;
    if (w.on && w.on !== w.w) out[`wo_${w.id}`] = w.on;
  }
  return out;
}

// Syllables for the first-grade "reading" world: letter + vowel.
export const VOWELS = [
  { id: 'a', mark: 'ָ', name: 'קָמָץ', lat: 'a' },
  { id: 'i', mark: 'ִי', name: 'חִירִיק', lat: 'i' },
  { id: 'o', mark: 'וֹ', name: 'חוֹלָם', lat: 'o' },
  { id: 'u', mark: 'וּ', name: 'שׁוּרוּק', lat: 'u' },
  { id: 'e', mark: 'ֶ', name: 'סֶגּוֹל', lat: 'e' },
];

// Build a syllable string: base consonant (+ dagesh for בּ כּ פּ, shin dot for שׁ) + vowel.
export function syllable(l, v) {
  let c = l.ch;
  if (['bet', 'kaf', 'pe'].includes(l.id)) c += 'ּ';
  if (l.id === 'shin') c += 'ׁ';
  return c + v.mark;
}

export function allLines() {
  const all = { ...PHRASES };
  for (const l of LETTERS) Object.assign(all, letterLines(l));
  for (const l of LETTERS) {
    if (l.final || l.id === 'vav') continue;
    for (const v of VOWELS) all[`sy_${l.id}_${v.id}`] = syllable(l, v);
  }
  for (const v of VOWELS) all[`v_${v.id}`] = v.name;
  return all;
}
