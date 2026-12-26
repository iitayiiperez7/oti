// Worlds (themes) and the picture vocabulary. Pure data, shared by the app and the build tools.
// Each world teaches 3 letters (in the recommended first-grade order) and brings its own words.
// Word: [id, word with niqqud, English picture description (for the illustration), worlds]

export const WORLDS = [
  { id: 'home', name: 'הַבַּיִת', letters: ['mem', 'mem_s', 'resh'], color: '#F2780C', bg: ['#FFE9D6', '#FFD1A8'],
    scene: 'a cozy colorful kids home interior: living room with sofa, lamp, window, toys on the rug, kitchen in the background',
    intro: 'בָּרוּךְ הַבָּא הַבַּיְתָה! בּוֹא נְגַלֶּה מָה יֵשׁ בַּבַּיִת.' },
  { id: 'market', name: 'הַסּוּפֶּר', letters: ['shin', 'lamed', 'alef'], color: '#2E9E5B', bg: ['#E2F6E9', '#BFE8CC'],
    scene: 'a bright friendly supermarket aisle with shelves of fruits, vegetables, bread and a shopping cart',
    intro: 'הִגַּעְנוּ לַסּוּפֶּר! יֵשׁ פֹּה כָּל כָּךְ הַרְבֵּה דְּבָרִים טְעִימִים.' },
  { id: 'playground', name: 'גַּן הַמִּשְׂחָקִים', letters: ['yod', 'tav', 'nun'], color: '#D63A9C', bg: ['#FFE3F3', '#FFC2E3'],
    scene: 'a sunny colorful playground with swings, a slide, a sandbox, trees and a bench',
    intro: 'יֵשׁ! גַּן הַמִּשְׂחָקִים! בּוֹא נִתְנַדְנֵד וְנִלְמַד.' },
  { id: 'city', name: 'הָעִיר', letters: ['nun_s', 'dalet', 'gimel'], color: '#2F6FED', bg: ['#E3EEFF', '#BFD5FF'],
    scene: 'a cheerful small city street with buildings, a bus, cars, a traffic light, a bridge and a few shops',
    intro: 'בָּרוּךְ הַבָּא לָעִיר! תִּרְאֶה כַּמָּה מְכוֹנִיּוֹת וּבִנְיָנִים.' },
  { id: 'farm', name: 'הַחַוָּה', letters: ['het', 'bet', 'qof'], color: '#B5651D', bg: ['#FFF1D6', '#F7D99A'],
    scene: 'a happy farm with a red barn, a fence, a cow, a sheep, chickens and a tractor in green fields',
    intro: 'מוּ! הִגַּעְנוּ לַחַוָּה. בּוֹא נַכִּיר אֶת הַחַיּוֹת.' },
  { id: 'forest', name: 'הַיַּעַר', letters: ['pe', 'pe_s', 'samekh'], color: '#1E7A45', bg: ['#DDF3E2', '#A9DDB8'],
    scene: 'a magical friendly forest with tall trees, mushrooms, flowers, a stream and a small tent',
    intro: 'שְׁשְׁשְׁ... אֲנַחְנוּ בַּיַּעַר. מִי גָּר פֹּה?' },
  { id: 'beach', name: 'חֻפְשָׁה בַּיָּם', letters: ['ayin', 'kaf', 'kaf_s'], color: '#0E9F94', bg: ['#DDF7F5', '#A8E6F0'],
    scene: 'a sunny beach with gentle blue waves, golden sand, a beach umbrella, a sailboat and a kite in the sky',
    intro: 'יֵשׁ חֻפְשָׁה! בּוֹא נָרוּץ לַיָּם וְנִבְנֶה אַרְמוֹן בַּחוֹל.' },
  { id: 'desert', name: 'הַמִּדְבָּר', letters: ['tsadi', 'tsadi_s', 'zayin'], color: '#D9822B', bg: ['#FFEBD1', '#F5C98E'],
    scene: 'a warm friendly desert with sand dunes, cacti, a camel, rocks and a big smiling sun',
    intro: 'אוּף, חַם פֹּה! הִגַּעְנוּ לַמִּדְבָּר. מָה נִמְצָא בֵּין הַדְּיוּנוֹת?' },
  { id: 'hobbies', name: 'תַּחְבִּיבִים', letters: ['he', 'tet', 'vav'], color: '#7B4FE0', bg: ['#EEE6FF', '#D2C2FF'],
    scene: 'a bright kids hobby room with a guitar, a drum, paints and an easel, books, a soccer ball and a trampoline',
    intro: 'מָה אַתָּה הֲכִי אוֹהֵב לַעֲשׂוֹת? בּוֹא נְשַׂחֵק, נְצַיֵּר וּנְנַגֵּן!' },
];

const RAW = [
  // ---------- home ----------
  ['mita', 'מִטָּה', "a cozy kid's bed with a pillow and blanket", 'home'],
  ['mekarer', 'מְקָרֵר', 'a refrigerator', 'home'],
  ['mazleg', 'מַזְלֵג', 'a fork', 'home'],
  ['magevet', 'מַגֶּבֶת', 'a fluffy folded towel', 'home beach'],
  ['menora', 'מְנוֹרָה', 'a table lamp', 'home'],
  ['mivreshet', 'מִבְרֶשֶׁת', 'a toothbrush with toothpaste', 'home'],
  ['mayim', 'מַיִם', 'a glass of water', 'home'],
  ['mara', 'מַרְאָה', 'a round mirror', 'home'],
  ['mafteach', 'מַפְתֵּחַ', 'a key', 'home'],
  ['sulam', 'סֻלָּם', 'a wooden ladder', 'home'],
  ['bgadim', 'בְּגָדִים', "a neat pile of kids' clothes: shirt, pants and socks", 'home'],
  ['tsaatsuim', 'צַעֲצוּעִים', 'a toy box full of toys', 'home'],
  ['robot', 'רוֹבּוֹט', 'a friendly toy robot', 'home hobbies'],
  ['radio', 'רָדְיוֹ', 'a retro radio', 'home'],
  ['riba', 'רִבָּה', 'a jar of strawberry jam', 'home market'],
  ['shulchan', 'שֻׁלְחָן', 'a wooden table', 'home'],
  ['kise', 'כִּסֵּא', 'a chair', 'home'],
  ['sapa', 'סַפָּה', 'a sofa', 'home'],
  ['kos', 'כּוֹס', 'a cup', 'home'],
  ['kapit', 'כַּפִּית', 'a teaspoon', 'home'],
  ['tsalachat', 'צַלַּחַת', 'a plate', 'home'],
  ['chalon', 'חַלּוֹן', 'a window with curtains', 'home city'],
  ['delet', 'דֶּלֶת', 'a front door', 'home city'],
  ['shaon', 'שָׁעוֹן', 'a wall clock', 'home'],
  ['sabon', 'סַבּוֹן', 'a bar of soap with bubbles', 'home'],
  ['ambatya', 'אַמְבַּטְיָה', 'a bathtub with bubbles and a rubber duck', 'home'],
  ['televizya', 'טֶלֶוִיזְיָה', 'a television', 'home'],
  ['telefon', 'טֶלֶפוֹן', 'a mobile phone', 'home'],
  ['vilon', 'וִילוֹן', 'window curtains', 'home'],
  ['vafel', 'וָפֶל', 'a waffle', 'home market'],
  ['kubiyot', 'קֻבִּיּוֹת', 'colorful toy building blocks', 'home hobbies'],
  ['ner', 'נֵר', 'a candle', 'home'],
  ['chatul', 'חָתוּל', 'a cat', 'home farm'],
  ['kelev', 'כֶּלֶב', 'a dog', 'home farm'],
  ['karit', 'כָּרִית', 'a pillow', 'home'],
  ['dubi', 'דֻּבִּי', 'a teddy bear', 'home'],
  // ---------- market ----------
  ['avatiach', 'אֲבַטִּיחַ', 'a slice of watermelon', 'market'],
  ['agas', 'אַגָּס', 'a pear', 'market'],
  ['orez', 'אֹרֶז', 'a bowl of rice', 'market'],
  ['ananas', 'אֲנָנָס', 'a pineapple', 'market'],
  ['banana', 'בָּנָנָה', 'a banana', 'market'],
  ['beitsa', 'בֵּיצָה', 'an egg', 'market farm'],
  ['gvina', 'גְּבִינָה', 'a wedge of yellow cheese', 'market'],
  ['gezer', 'גֶּזֶר', 'a carrot', 'market farm'],
  ['glida', 'גְּלִידָה', 'an ice cream cone', 'market beach city'],
  ['lechem', 'לֶחֶם', 'a loaf of bread', 'market'],
  ['limon', 'לִימוֹן', 'a lemon', 'market'],
  ['lachmaniya', 'לַחְמָנִיָּה', 'a bread roll', 'market'],
  ['shokolad', 'שׁוֹקוֹלָד', 'a chocolate bar', 'market'],
  ['shum', 'שׁוּם', 'a garlic bulb', 'market'],
  ['shampo', 'שַׁמְפּוֹ', 'a shampoo bottle', 'market home'],
  ['chalav', 'חָלָב', 'a carton of milk', 'market farm'],
  ['tapuach', 'תַּפּוּחַ', 'a red apple', 'market'],
  ['tut', 'תּוּת', 'a strawberry', 'market'],
  ['agvaniya', 'עַגְבָנִיָּה', 'a tomato', 'market'],
  ['agala', 'עֲגָלָה', 'a supermarket shopping cart', 'market'],
  ['kupa', 'קֻפָּה', 'a supermarket cash register', 'market'],
  ['mits', 'מִיץ', 'a glass of orange juice', 'market'],
  ['pita', 'פִּיתָה', 'a pita bread', 'market'],
  ['zayit', 'זַיִת', 'green olives', 'market'],
  ['yogurt', 'יוֹגוּרְט', 'a cup of yogurt', 'market'],
  ['rimon', 'רִמּוֹן', 'a pomegranate', 'market'],
  ['melafefon', 'מְלָפְפוֹן', 'a cucumber', 'market'],
  ['uga', 'עוּגָה', 'a birthday cake with candles', 'market'],
  // ---------- playground ----------
  ['nadneda', 'נַדְנֵדָה', 'a playground swing', 'playground'],
  ['naal', 'נַעַל', 'a sneaker', 'playground home'],
  ['nemala', 'נְמָלָה', 'a cute ant', 'playground'],
  ['miglasha', 'מִגְלָשָׁה', 'a playground slide', 'playground'],
  ['safsal', 'סַפְסָל', 'a park bench', 'playground city'],
  ['kadur', 'כַּדּוּר', 'a colorful ball', 'playground beach'],
  ['balon', 'בָּלוֹן', 'a red balloon', 'playground'],
  ['ofanayim', 'אוֹפַנַּיִם', "a kid's bicycle", 'playground hobbies'],
  ['korkinet', 'קוֹרְקִינֵט', 'a kick scooter', 'playground'],
  ['yeled', 'יֶלֶד', 'a happy little boy', 'playground'],
  ['yalda', 'יַלְדָּה', 'a happy little girl', 'playground'],
  ['yoyo', 'יוֹ־יוֹ', 'a yo-yo toy', 'playground hobbies'],
  ['yona', 'יוֹנָה', 'a pigeon', 'playground city'],
  ['teivatchol', 'תֵּבַת חוֹל', 'a sandbox with a bucket and a shovel', 'playground'],
  ['tik', 'תִּיק', "a kid's backpack", 'playground'],
  ['dli', 'דְּלִי', 'a sand bucket with a shovel', 'playground beach'],
  ['etz', 'עֵץ', 'a tree', 'playground forest'],
  ['parpar', 'פַּרְפַּר', 'a butterfly', 'playground forest'],
  // ---------- city ----------
  ['binyan', 'בִּנְיָן', 'a tall apartment building', 'city'],
  ['avirom', 'אֲוִירוֹן', 'an airplane', 'city'],
  ['iton', 'עִתּוֹן', 'a folded newspaper', 'city'],
  ['degel', 'דֶּגֶל', 'the flag of Israel on a pole', 'city'],
  ['davar', 'דַּוָּר', 'a friendly mail carrier holding a letter', 'city'],
  ['gesher', 'גֶּשֶׁר', 'a bridge over a river', 'city'],
  ['galgal', 'גַּלְגַּל', 'a car wheel', 'city'],
  ['ramzor', 'רַמְזוֹר', 'a traffic light', 'city'],
  ['rakevet', 'רַכֶּבֶת', 'a train', 'city'],
  ['mechonit', 'מְכוֹנִית', 'a small car', 'city'],
  ['masait', 'מַשָּׂאִית', 'a truck', 'city'],
  ['otobus', 'אוֹטוֹבּוּס', 'a city bus', 'city'],
  ['monit', 'מוֹנִית', 'a yellow taxi', 'city'],
  ['kabai', 'כַּבַּאי', 'a friendly firefighter', 'city'],
  ['chanut', 'חֲנוּת', 'a small shop with a striped awning', 'city'],
  ['helikopter', 'הֶלִיקוֹפְּטֶר', 'a helicopter', 'city'],
  ['ofanoa', 'אוֹפַנּוֹעַ', 'a motorcycle', 'city'],
  ['ambulans', 'אַמְבּוּלַנְס', 'an ambulance', 'city'],
  // ---------- farm ----------
  ['chamor', 'חֲמוֹר', 'a donkey', 'farm'],
  ['chita', 'חִטָּה', 'golden wheat stalks', 'farm'],
  ['barvaz', 'בַּרְוָז', 'a duck', 'farm'],
  ['kash', 'קַשׁ', 'a bale of hay', 'farm'],
  ['kishu', 'קִשּׁוּא', 'a zucchini', 'farm market'],
  ['para', 'פָּרָה', 'a cow', 'farm'],
  ['tarnegol', 'תַּרְנְגוֹל', 'a rooster', 'farm'],
  ['kivsa', 'כִּבְשָׂה', 'a sheep', 'farm'],
  ['sus', 'סוּס', 'a horse', 'farm'],
  ['ez', 'עֵז', 'a goat', 'farm'],
  ['traktor', 'טְרַקְטוֹר', 'a red tractor', 'farm'],
  ['efroach', 'אֶפְרוֹחַ', 'a fluffy yellow chick', 'farm'],
  ['dachlil', 'דַּחְלִיל', 'a friendly scarecrow', 'farm'],
  ['gader', 'גָּדֵר', 'a wooden fence', 'farm'],
  ['veterinar', 'וֶטֶרִינָר', 'a veterinarian with a stethoscope holding a puppy', 'farm'],
  // ---------- forest ----------
  ['pitriya', 'פִּטְרִיָּה', 'a red mushroom with white dots', 'forest'],
  ['perach', 'פֶּרַח', 'a flower', 'forest'],
  ['yanshuf', 'יַנְשׁוּף', 'an owl', 'forest'],
  ['anaf', 'עָנָף', 'a tree branch with leaves', 'forest'],
  ['kof', 'קוֹף', 'a monkey', 'forest'],
  ['snai', 'סְנָאִי', 'a squirrel holding an acorn', 'forest'],
  ['sela', 'סֶלַע', 'a big grey rock', 'forest desert'],
  ['sal', 'סַל', 'a picnic basket', 'forest'],
  ['dov', 'דֹּב', 'a brown bear', 'forest'],
  ['shual', 'שׁוּעָל', 'a fox', 'forest'],
  ['kipod', 'קִפּוֹד', 'a hedgehog', 'forest'],
  ['tsvi', 'צְבִי', 'a deer', 'forest'],
  ['ken', 'קֵן', 'a bird nest with eggs', 'forest'],
  ['ohel', 'אֹהֶל', 'a camping tent', 'forest desert'],
  ['medura', 'מְדוּרָה', 'a campfire', 'forest'],
  ['chilazon', 'חִלָּזוֹן', 'a snail', 'forest'],
  ['tsipor', 'צִפּוֹר', 'a little bird', 'forest'],
  ['ale', 'עָלֶה', 'a green leaf', 'forest'],
  ['zeev', 'זְאֵב', 'a wolf', 'forest'],
  // ---------- beach ----------
  ['afifon', 'עֲפִיפוֹן', 'a colorful kite', 'beach'],
  ['arsal', 'עַרְסָל', 'a hammock between two palm trees', 'beach'],
  ['anan', 'עָנָן', 'a fluffy white cloud', 'beach'],
  ['kova', 'כּוֹבַע', 'a sun hat', 'beach'],
  ['kafkafim', 'כַּפְכַּפִּים', 'a pair of flip-flops', 'beach'],
  ['yam', 'יָם', 'the sea with gentle waves', 'beach'],
  ['chol', 'חוֹל', 'a sand castle on golden sand', 'beach desert'],
  ['shemesh', 'שֶׁמֶשׁ', 'a smiling sun', 'beach desert'],
  ['tsedef', 'צֶדֶף', 'a seashell', 'beach'],
  ['sira', 'סִירָה', 'a sailboat', 'beach'],
  ['dag', 'דָּג', 'a fish', 'beach'],
  ['shimshiya', 'שִׁמְשִׁיָּה', 'a beach umbrella', 'beach'],
  ['mishkafayim', 'מִשְׁקָפַיִם', 'a pair of sunglasses', 'beach'],
  ['tsav', 'צָב', 'a turtle', 'beach desert'],
  // ---------- desert ----------
  ['gamal', 'גָּמָל', 'a camel', 'desert'],
  ['kaktus', 'קַקְטוּס', 'a cactus', 'desert'],
  ['tsabar', 'צַבָּר', 'a prickly pear cactus with pink fruits', 'desert'],
  ['akrav', 'עַקְרָב', 'a friendly cartoon scorpion', 'desert'],
  ['letaa', 'לְטָאָה', 'a lizard', 'desert'],
  ['nachash', 'נָחָשׁ', 'a friendly snake', 'desert'],
  ['zikit', 'זִקִּית', 'a chameleon', 'desert'],
  ['zahav', 'זָהָב', 'a small treasure chest full of gold coins', 'desert'],
  ['har', 'הַר', 'a mountain', 'desert hobbies'],
  // ---------- hobbies ----------
  ['gitara', 'גִּיטָרָה', 'a guitar', 'hobbies'],
  ['tof', 'תֹּף', 'a drum', 'hobbies'],
  ['tsvaim', 'צְבָעִים', 'a paint palette with many colors', 'hobbies'],
  ['michchol', 'מִכְחוֹל', 'a paintbrush', 'hobbies'],
  ['sefer', 'סֵפֶר', 'an open picture book', 'hobbies'],
  ['kaduregel', 'כַּדּוּרֶגֶל', 'a soccer ball', 'hobbies'],
  ['tenis', 'טֶנִיס', 'a tennis racket and a tennis ball', 'hobbies'],
  ['trampolina', 'טְרַמְפּוֹלִינָה', 'a trampoline', 'hobbies'],
  ['vered', 'וֶרֶד', 'a red rose', 'hobbies'],
  ['video', 'וִידֵאוֹ', 'a video camera', 'hobbies'],
  ['hatsaga', 'הַצָּגָה', 'a puppet show theater with red curtains', 'hobbies'],
  ['brecha', 'בְּרֵכָה', 'a swimming pool with a float ring', 'hobbies'],
  ['chets', 'חֵץ', 'a bow and arrow', 'hobbies'],
  // ---------- general (letter coverage) ----------
  ['melech', 'מֶלֶךְ', 'a cartoon king with a crown', ''],
  ['malach', 'מַלְאָךְ', 'a cute little angel', ''],
  ['derech', 'דֶּרֶךְ', 'a winding country road', ''],
  ['kaf', 'כַּף', 'a big spoon', ''],
  ['of', 'עוֹף', 'a hen', ''],
  ['af', 'אַף', 'a cartoon nose', ''],
  ['hipopotam', 'הִיפּוֹפּוֹטָם', 'a hippopotamus', ''],
  ['zebra', 'זֶבְּרָה', 'a zebra', ''],
  ['arye', 'אַרְיֵה', 'a friendly lion', ''],
  ['pil', 'פִּיל', 'an elephant', ''],
  ['tsfardea', 'צְפַרְדֵּעַ', 'a frog', ''],
  ['tanin', 'תַּנִּין', 'a friendly crocodile', ''],
  ['namer', 'נָמֵר', 'a tiger', ''],
  ['keshet', 'קֶשֶׁת', 'a rainbow', ''],
  ['lev', 'לֵב', 'a red heart', ''],
  ['dinozaur', 'דִּינוֹזָאוּר', 'a friendly green dinosaur', ''],
  ['zer', 'זֵר', 'a bouquet of flowers', ''],
  // sin, and more final letters
  ['simla', 'שִׂמְלָה', 'a pretty pink dress', ''],
  ['sak', 'שַׂק', 'a brown burlap sack tied with a rope', ''],
  ['safam', 'שָׂפָם', 'a big curly brown moustache only, no face', ''],
  ['sade', 'שָׂדֶה', 'a green field with furrows under a blue sky', ''],
  ['sear', 'שֵׂעָר', 'the back of a girl head with long brown hair and a comb', ''],
  ['karich', 'כָּרִיךְ', 'a sandwich with cheese and lettuce', ''],
  ['berech', 'בֶּרֶךְ', 'a bent child knee with a small bandage on it', ''],
  ['kots', 'קוֹץ', 'a green stem with one big sharp thorn', ''],
  ['naats', 'נַעַץ', 'a red push pin thumbtack', ''],
  ['tuki', 'תֻּכִּי', 'a parrot', ''],
];

const HEB = /[֑-ׇ]/;
const FINAL_ID = { 'ך': 'kaf_s', 'ם': 'mem_s', 'ן': 'nun_s', 'ף': 'pe_s', 'ץ': 'tsadi_s' };
const BASE_ID = { 'א': 'alef', 'ב': 'bet', 'ג': 'gimel', 'ד': 'dalet', 'ה': 'he', 'ו': 'vav', 'ז': 'zayin', 'ח': 'het', 'ט': 'tet', 'י': 'yod', 'כ': 'kaf', 'ל': 'lamed', 'מ': 'mem', 'נ': 'nun', 'ס': 'samekh', 'ע': 'ayin', 'פ': 'pe', 'צ': 'tsadi', 'ק': 'qof', 'ר': 'resh', 'ש': 'shin', 'ת': 'tav' };
export const plain = s => s.replace(/[֑-ׇ]/g, '');

// First consonant+vowel unit, e.g. בָּנָנָה → בָּ, אוֹטוֹבּוּס → אוֹ, פִּיצָה → פִּי, שׁוּם → שׁוּ
export function onsetOf(w) {
  const c = [...w];
  let i = 1;
  while (i < c.length && HEB.test(c[i])) i++;
  let on = c.slice(0, i).join('');
  const hasVowel = /[ְ-ֻ]/.test(on.slice(1).replace(/ּ|ׁ|ׂ/g, ''));
  if (c[i] === 'ו' && (c[i + 1] === 'ֹ' || (c[i + 1] === 'ּ' && !hasVowel))) on += c[i] + c[i + 1];
  else if (c[i] === 'י' && /ִ|ֵ/.test(on) && !HEB.test(c[i + 1] || '')) on += 'י';
  return on;
}
// Last syllable, for final letters, e.g. בָּלוֹן → לוֹן
export function codaOf(w) {
  const c = [...plainKeep(w)];
  // walk back to the previous consonant that carries a vowel
  let i = c.length - 1;
  while (i > 0 && HEB.test(c[i])) i--;            // at the final consonant
  let j = i - 1;
  while (j > 0 && (HEB.test(c[j]) || c[j] === 'ו' || c[j] === 'י')) j--;
  // an isolated echo drops a dagesh that doesn't change the sound (תַּנִּין → נִין), but keeps בּ כּ פּ (סַבּוֹן → בּוֹן)
  const coda = c.slice(Math.max(0, j), c.length).join('');
  return /^[בכפ]/.test(coda) ? coda : coda.replace(/^(.[֑-ׇ]*?)ּ/, '$1');
}
function plainKeep(w) { return w.replace(/־/g, ''); }

export const WORDS = RAW.map(([id, w, prompt, worlds]) => {
  const p = plain(w).replace(/[ ־]/g, '');
  const first = p[0], last = p[p.length - 1];
  const isSin = w.startsWith('שׂ') || /^ש[ֱ-ֻ]*ׂ/.test(w);
  return {
    id, w, prompt,
    worlds: worlds ? worlds.split(' ') : [],
    first: isSin ? null : BASE_ID[first] || null,
    last: FINAL_ID[last] || null,
    on: onsetOf(w),
  };
});
export const WORD = Object.fromEntries(WORDS.map(w => [w.id, w]));

// Words for a letter: initial letter for base letters, final letter for sofit letters.
// Words from the given world come first.
export function wordsFor(letterId, worldId) {
  const isFinal = letterId.endsWith('_s');
  const list = WORDS.filter(w => (isFinal ? w.last : w.first) === letterId);
  return list.sort((a, b) => (b.worlds.includes(worldId) - a.worlds.includes(worldId)));
}
export const worldOf = letterId => WORLDS.find(w => w.letters.includes(letterId));
export const wordsIn = worldId => WORDS.filter(w => w.worlds.includes(worldId));
