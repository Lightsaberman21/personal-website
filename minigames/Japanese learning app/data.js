/* Kana Dojo — Curriculum, Mnemonics, Lookalikes, and Real-Word Bank */
(function (global) {
  'use strict';

  // [id, name, group, hiraList, kataList, romajiList, baseRowId, mark]
  // For basic/voiced: 5 slots (a i u e o), '-' = empty slot
  // For yoon: 3 slots (ya yu yo)
  const RAW_ROWS = [
    ['', 'Vowels', 'basic', ['あ', 'い', 'う', 'え', 'お'], ['ア', 'イ', 'ウ', 'エ', 'オ'], ['a', 'i', 'u', 'e', 'o']],
    ['k', 'K row', 'basic', ['か', 'き', 'く', 'け', 'こ'], ['カ', 'キ', 'ク', 'ケ', 'コ'], ['ka', 'ki', 'ku', 'ke', 'ko']],
    ['s', 'S row', 'basic', ['さ', 'し', 'す', 'せ', 'そ'], ['サ', 'シ', 'ス', 'セ', 'ソ'], ['sa', 'shi', 'su', 'se', 'so']],
    ['t', 'T row', 'basic', ['た', 'ち', 'つ', 'て', 'と'], ['タ', 'チ', 'ツ', 'テ', 'ト'], ['ta', 'chi', 'tsu', 'te', 'to']],
    ['n', 'N row', 'basic', ['な', 'に', 'ぬ', 'ね', 'の'], ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'], ['na', 'ni', 'nu', 'ne', 'no']],
    ['h', 'H row', 'basic', ['は', 'ひ', 'ふ', 'へ', 'ほ'], ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'], ['ha', 'hi', 'fu', 'he', 'ho']],
    ['m', 'M row', 'basic', ['ま', 'み', 'む', 'め', 'も'], ['マ', 'ミ', 'ム', 'メ', 'モ'], ['ma', 'mi', 'mu', 'me', 'mo']],
    ['y', 'Y row', 'basic', ['や', null, 'ゆ', null, 'よ'], ['ヤ', null, 'ユ', null, 'ヨ'], ['ya', null, 'yu', null, 'yo']],
    ['r', 'R row', 'basic', ['ら', 'り', 'る', 'れ', 'ろ'], ['ラ', 'リ', 'ル', 'レ', 'ロ'], ['ra', 'ri', 'ru', 're', 'ro']],
    ['w', 'W row', 'basic', ['わ', null, null, null, 'を'], ['ワ', null, null, null, 'ヲ'], ['wa', null, null, null, 'wo']],
    ['N', 'Final n', 'basic', ['ん', null, null, null, null], ['ン', null, null, null, null], ['n', null, null, null, null]],

    ['g', 'G row', 'voiced', ['が', 'ぎ', 'ぐ', 'げ', 'ご'], ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ'], ['ga', 'gi', 'gu', 'ge', 'go'], 'k', '゛'],
    ['z', 'Z row', 'voiced', ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'], ['ザ', 'ジ', 'ズ', 'ゼ', 'ゾ'], ['za', 'ji', 'zu', 'ze', 'zo'], 's', '゛'],
    ['d', 'D row', 'voiced', ['だ', 'ぢ', 'づ', 'で', 'ど'], ['ダ', 'ヂ', 'ヅ', 'デ', 'ド'], ['da', 'ji/di', 'zu/du', 'de', 'do'], 't', '゛'],
    ['b', 'B row', 'voiced', ['ば', 'び', 'ぶ', 'べ', 'ぼ'], ['バ', 'ビ', 'ブ', 'ベ', 'ボ'], ['ba', 'bi', 'bu', 'be', 'bo'], 'h', '゛'],
    ['p', 'P row', 'voiced', ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'], ['パ', 'ピ', 'プ', 'ペ', 'ポ'], ['pa', 'pi', 'pu', 'pe', 'po'], 'h', '゜'],

    ['ky', 'KY combos', 'yoon', ['きゃ', 'きゅ', 'きょ'], ['キャ', 'キュ', 'キョ'], ['kya', 'kyu', 'kyo'], 'k', 'ゃゅょ'],
    ['sh', 'SH combos', 'yoon', ['しゃ', 'しゅ', 'しょ'], ['シャ', 'シュ', 'ショ'], ['sha', 'shu', 'sho'], 's', 'ゃゅょ'],
    ['ch', 'CH combos', 'yoon', ['ちゃ', 'ちゅ', 'ちょ'], ['チャ', 'チュ', 'チョ'], ['cha', 'chu', 'cho'], 't', 'ゃゅょ'],
    ['ny', 'NY combos', 'yoon', ['にゃ', 'にゅ', 'にょ'], ['ニャ', 'ニュ', 'ニョ'], ['nya', 'nyu', 'nyo'], 'n', 'ゃゅょ'],
    ['hy', 'HY combos', 'yoon', ['ひゃ', 'ひゅ', 'ひょ'], ['ヒャ', 'ヒュ', 'ヒョ'], ['hya', 'hyu', 'hyo'], 'h', 'ゃゅょ'],
    ['my', 'MY combos', 'yoon', ['みゃ', 'みゅ', 'みょ'], ['ミャ', 'ミュ', 'ミョ'], ['mya', 'myu', 'myo'], 'm', 'ゃゅょ'],
    ['ry', 'RY combos', 'yoon', ['りゃ', 'りゅ', 'りょ'], ['リャ', 'リュ', 'リョ'], ['rya', 'ryu', 'ryo'], 'r', 'ゃゅょ'],
    ['gy', 'GY combos', 'yoon', ['ぎゃ', 'ぎゅ', 'ぎょ'], ['ギャ', 'ギュ', 'ギョ'], ['gya', 'gyu', 'gyo'], 'g', 'ゃゅょ'],
    ['j', 'J combos', 'yoon', ['じゃ', 'じゅ', 'じょ'], ['ジャ', 'ジュ', 'ジョ'], ['ja', 'ju', 'jo'], 'z', 'ゃゅょ'],
    ['by', 'BY combos', 'yoon', ['びゃ', 'びゅ', 'びょ'], ['ビャ', 'ビュ', 'ビョ'], ['bya', 'byu', 'byo'], 'b', 'ゃゅょ'],
    ['py', 'PY combos', 'yoon', ['ぴゃ', 'ぴゅ', 'ぴょ'], ['ピャ', 'ピュ', 'ピョ'], ['pya', 'pyu', 'pyo'], 'p', 'ゃゅょ']
  ];

  // Visual mnemonics tailored separately for Hiragana and Katakana shapes
  const MNEMONICS = {
    h: {
      'あ': 'Looks like a lowercase "a" tucked inside a swirling apple.',
      'い': 'Two vertical eels swimming side by side ("ii" as in eel).',
      'う': 'A person hunched over saying "oooh!" with a hat floating above.',
      'え': 'An energetic runner sprinting left to right ("eh!").',
      'お': 'A golf tee and ball — hit a hole-in-one ("oh!") with a flying dot.',
      'か': 'A sharp blade cutting ("ka-t") with a flying drop on the right.',
      'き': 'An old-fashioned skeleton key ("ki") with two teeth.',
      'く': 'A cuckoo bird\'s open beak ("ku").',
      'け': 'A wooden beer keg ("ke") standing upright.',
      'こ': 'Two koi fish swimming parallel ("ko").',
      'さ': 'A smiling face or a samurai holding a sword — one crossbar ("sa"), unlike き with two.',
      'し': 'A shepherd\'s crook or fishing hook dipping down ("she" fishes).',
      'す': 'A swing looping down on a rope ("su-wing").',
      'せ': 'A mouth open saying ("se-y") something.',
      'そ': 'A zig-zag sewing stitch ("so-w") made in one stroke.',
      'た': 'Literally looks like the letters "t" and "a" side by side ("ta").',
      'ち': 'Looks like a cheerful number "5" — cheerleader ("chi")!',
      'つ': 'A curling tsunami wave ("tsu").',
      'て': 'A dog\'s tail ("te-il") or an outstretched hand (te).',
      'と': 'A toe ("to") with a splinter stuck in it.',
      'な': 'A knot ("na") tied below a little cross and flying dot.',
      'に': 'A knee ("ni") cap on the left with two lines on the right.',
      'ぬ': 'Swirling noodles ("nu") held by chopsticks — ends in a curly loop.',
      'ね': 'A sleeping snail or cat ("ne-ko") curled in a loop on the right.',
      'の': 'A "NO" prohibition sign spiraling inward ("no").',
      'は': 'Looks like the capital letter "H" plus an "a" loop ("ha!").',
      'ひ': 'A big cheeky grin laughing "hee-hee!" ("hi").',
      'ふ': 'Mount Fuji ("fu") with clouds floating on either side.',
      'へ': 'A mountain peak pointing up to heaven ("he").',
      'ほ': 'Like は (ha), wearing a roof hat on top — "ho-ho-ho!"',
      'ま': 'A mast ("ma") with two sails and an anchor loop below.',
      'み': 'Looks like a curvy number "21" — "who turned 21? Me (mi)!"',
      'む': 'A cow\'s face mooing ("mu") with a horn dot floating right.',
      'め': 'Noodles without the end loop — looks like an eye ("me" means eye!).',
      'も': 'A fish hook with two worms to catch "mo-re" fish.',
      'や': 'A shaggy yak ("ya") with horns sticking up.',
      'ゆ': 'A tropical fish swimming in a "U" shape ("yu").',
      'よ': 'A yo-yo ("yo") hanging from a finger.',
      'ら': 'A rabbit ("ra") sitting upright with ears perched on top.',
      'り': 'Two tall reeds ("ri") swaying side by side.',
      'る': 'A ruby ("ru") held safely inside the bottom loop (ろ has no ruby).',
      'れ': 'A reindeer ("re") kicking its right leg outward — no tail loop.',
      'ろ': 'A plain road ("ro") — like る without the bottom ruby loop.',
      'わ': 'A white swan or wasp ("wa") with a round belly sweeping inward.',
      'を': 'Someone diving ("whoa!") into a curved pool.',
      'ん': 'Literally looks like a cursive letter "n"!'
    },
    k: {
      'ア': 'An axe ("a") head pointing down and right.',
      'イ': 'An eagle ("ee") perched on a slanted branch.',
      'ウ': 'Like hiragana う, squared off into an umbrella top ("u").',
      'エ': 'An elevator ("e") door or I-beam.',
      'オ': 'An opera singer ("o") striking a dramatic pose.',
      'カ': 'Matches hiragana か without the extra flying drop ("ka").',
      'キ': 'The top half of hiragana き — still looks like a key ("ki").',
      'ク': 'A cook\'s ("ku") chef hat or a sharp crow\'s beak.',
      'ケ': 'A tilted capital "K" ("ke").',
      'コ': 'Two crisp corners ("ko") forming a bracket.',
      'サ': 'A cactus in the Sahara ("sa") — right leg curves longer than left.',
      'シ': 'A smiley face looking UP-RIGHT ("she" smiles; two dots stack vertically on the left).',
      'ス': 'A skier zooming down a slope ("su-ki").',
      'セ': 'Sharper version of hiragana せ ("se").',
      'ソ': 'One needle and thread ("so-w") — dot sits on top, long stroke sweeps DOWN from upper-right.',
      'タ': 'A dinner table or taco ("ta") — like ク with a center dash.',
      'チ': 'A cheerleader ("chi") doing a split under a roof.',
      'ツ': 'Two drops dripping DOWN from the top ("tsu-nami"; dots sit side-by-side at top).',
      'テ': 'A telephone pole ("te") with two crossbars.',
      'ト': 'A totem pole ("to") with one branch sticking right.',
      'ナ': 'A sharp knife ("na-ife") blade crossing a handle.',
      'ニ': 'Two horizontal needles ("ni" also means two in Japanese!).',
      'ヌ': 'Chopsticks crossing noodles ("nu") — looks like a crossed-out 7.',
      'ネ': 'A bird\'s nest ("ne") perched atop a branch.',
      'ノ': 'Just a single diagonal slash — "NO!" ("no").',
      'ハ': 'A peaked roof hut ("ha") or laughing eyebrows "HA!".',
      'ヒ': 'A person grinning "hee" — looks like a backward L with a crossbar.',
      'フ': 'A flag or feather ("fu") blowing to the left.',
      'ヘ': 'Identical to hiragana へ — a peak pointing to heaven ("he").',
      'ホ': 'A holy cross ("ho") with two sparks below.',
      'マ': 'A manta ray ("ma") gliding with an angled tail.',
      'ミ': 'Three parallel missiles ("mi") streaking right.',
      'ム': 'A cow\'s muzzle ("mu") shaped like a triangle.',
      'メ': 'An X-mark over a scar or eye ("me") — shorter top than ナ.',
      'モ': 'Squared-off version of hiragana も ("mo").',
      'ヤ': 'Sharp, streamlined version of hiragana や ("ya").',
      'ユ': 'A U-boat periscope ("yu") poking above a flat waterline.',
      'ヨ': 'A sideways capital "E" doing yoga ("yo") facing left.',
      'ラ': 'A rocking chair ("ra") with a lid floating above フ.',
      'リ': 'Same two reeds as hiragana り, crisp and straight ("ri").',
      'ル': 'Two tree roots ("ru") — one curving left, one hooking right.',
      'レ': 'A razor-sharp "L" ("re") slicing upward.',
      'ロ': 'A square robot mouth ("ro").',
      'ワ': 'A wine glass ("wa") — open at the top, unlike ウ which has a lid.',
      'ヲ': 'A surfer catching a wave ("wo") — like ラ with an extra middle bar.',
      'ン': 'One dot on the left, sweeping UP-RIGHT like a smiling "n" (contrast ソ going down!).'
    }
  };

  // Pronunciation tips for sounds that surprise English speakers
  const PRON_NOTES = {
    'a': 'Open "ah" as in father.',
    'i': 'Crisp "ee" as in see.',
    'u': 'Unrounded "oo" — keep lips relaxed, not puckered.',
    'e': 'Short "eh" as in pet.',
    'o': 'Clean "oh" as in more (no "w" glide at the end).',
    'shi': 'Soft "she" — no plain "si" sound in standard Japanese.',
    'chi': 'Like "chee" in cheese.',
    'tsu': 'Like the "ts" in cats followed by "u".',
    'fu': 'Soft breath between "f" and "h" — blow gently between both lips.',
    'ra': 'Light tongue tap between English "r", "l", and a soft "d".',
    'ri': 'Light tongue tap — touch the ridge just behind your upper teeth.',
    'ru': 'Light tongue tap + relaxed "u".',
    're': 'Light tongue tap + "eh".',
    'ro': 'Light tongue tap + "oh".',
    'wo': 'Usually pronounced "o" in modern speech; used as the object particle を.',
    'n': 'Syllabic "n" — takes a full beat (sounds like "m" before b/p/m).',
    'ji': 'Pronounced like "jee" in jeep (じ is standard; ぢ is rare).',
    'zu': 'Pronounced like "dzu/zu" (ず is standard; づ is rare).'
  };

  // Example word per basic & voiced character for each script: [word, reading, meaning]
  const EXAMPLES = {
    h: {
      'あ': ['あめ', 'ame', 'rain / candy'], 'い': ['いぬ', 'inu', 'dog'], 'う': ['うみ', 'umi', 'sea'],
      'え': ['えき', 'eki', 'station'], 'お': ['おちゃ', 'ocha', 'tea'],
      'か': ['かさ', 'kasa', 'umbrella'], 'き': ['きた', 'kita', 'north'], 'く': ['くも', 'kumo', 'cloud'],
      'け': ['いけ', 'ike', 'pond'], 'こ': ['こえ', 'koe', 'voice'],
      'さ': ['さくら', 'sakura', 'cherry blossom'], 'し': ['すし', 'sushi', 'sushi'], 'す': ['すき', 'suki', 'like'],
      'せ': ['せかい', 'sekai', 'world'], 'そ': ['そら', 'sora', 'sky'],
      'た': ['たこ', 'tako', 'octopus'], 'ち': ['くち', 'kuchi', 'mouth'], 'つ': ['つき', 'tsuki', 'moon'],
      'て': ['てがみ', 'tegami', 'letter'], 'と': ['とり', 'tori', 'bird'],
      'な': ['なつ', 'natsu', 'summer'], 'に': ['にく', 'niku', 'meat'], 'ぬ': ['いぬ', 'inu', 'dog'],
      'ね': ['ねこ', 'neko', 'cat'], 'の': ['のみもの', 'nomimono', 'drink'],
      'は': ['はな', 'hana', 'flower'], 'ひ': ['ひと', 'hito', 'person'], 'ふ': ['ふゆ', 'fuyu', 'winter'],
      'へ': ['へや', 'heya', 'room'], 'ほ': ['ほし', 'hoshi', 'star'],
      'ま': ['まち', 'machi', 'town'], 'み': ['みず', 'mizu', 'water'], 'む': ['むし', 'mushi', 'insect'],
      'め': ['あめ', 'ame', 'rain'], 'も': ['もり', 'mori', 'forest'],
      'や': ['やま', 'yama', 'mountain'], 'ゆ': ['ゆき', 'yuki', 'snow'], 'よ': ['よる', 'yoru', 'night'],
      'ら': ['そら', 'sora', 'sky'], 'り': ['りんご', 'ringo', 'apple'], 'る': ['くるま', 'kuruma', 'car'],
      'れ': ['はれ', 'hare', 'sunny'], 'ろ': ['しろ', 'shiro', 'white'],
      'わ': ['かわ', 'kawa', 'river'], 'を': ['みずを', 'mizu o', 'water (object)'], 'ん': ['ほん', 'hon', 'book'],
      'が': ['がくせい', 'gakusei', 'student'], 'ぎ': ['かぎ', 'kagi', 'key'], 'ぐ': ['ぐあい', 'guai', 'condition'],
      'げ': ['げんき', 'genki', 'healthy / energetic'], 'ご': ['ごはん', 'gohan', 'cooked rice / meal'],
      'ざ': ['かざん', 'kazan', 'volcano'], 'じ': ['じかん', 'jikan', 'time'], 'ず': ['みず', 'mizu', 'water'],
      'ぜ': ['かぜ', 'kaze', 'wind'], 'ぞ': ['かぞく', 'kazoku', 'family'],
      'だ': ['ともだち', 'tomodachi', 'friend'], 'ぢ': ['はなぢ', 'hanaji', 'nosebleed'], 'づ': ['つづく', 'tsuzuku', 'to continue'],
      'で': ['でんしゃ', 'densha', 'train'], 'ど': ['まど', 'mado', 'window'],
      'ば': ['かばん', 'kaban', 'bag'], 'び': ['えび', 'ebi', 'shrimp'], 'ぶ': ['ぶた', 'buta', 'pig'],
      'べ': ['たべる', 'taberu', 'to eat'], 'ぼ': ['ぼうし', 'boushi', 'hat'],
      'ぱ': ['さんぽ', 'sanpo', 'stroll'], 'ぴ': ['えんぴつ', 'enpitsu', 'pencil'], 'ぷ': ['てんぷら', 'tenpura', 'tempura'],
      'ぺ': ['ぺらぺら', 'perapera', 'fluent'], 'ぽ': ['たんぽぽ', 'tanpopo', 'dandelion'],
      'きゃ': ['きゃく', 'kyaku', 'guest'], 'きゅ': ['きゅうり', 'kyuuri', 'cucumber'], 'きょ': ['きょう', 'kyou', 'today'],
      'しゃ': ['しゃしん', 'shashin', 'photo'], 'しゅ': ['しゅみ', 'shumi', 'hobby'], 'しょ': ['しょくどう', 'shokudou', 'cafeteria'],
      'ちゃ': ['おちゃ', 'ocha', 'tea'], 'ちゅ': ['ちゅうごく', 'chuugoku', 'China'], 'ちょ': ['ちょっと', 'chotto', 'a little'],
      'にゃ': ['こんにゃく', 'konnyaku', 'konjac'], 'にゅ': ['ぎゅうにゅう', 'gyuunyuu', 'milk'], 'にょ': ['にょうぼう', 'nyoubou', 'wife'],
      'ひゃ': ['ひゃく', 'hyaku', 'hundred'], 'ひゅ': ['ひゅうが', 'hyuuga', 'Hyuga'], 'ひょ': ['ひょう', 'hyou', 'chart / hail'],
      'みゃ': ['みゃく', 'myaku', 'pulse'], 'みゅ': ['みゅう', 'myuu', 'mew'], 'みょ': ['みょうじ', 'myouji', 'surname'],
      'りゃ': ['りゃく', 'ryaku', 'abbreviation'], 'りゅ': ['りゅう', 'ryuu', 'dragon'], 'りょ': ['りょこう', 'ryokou', 'travel'],
      'ぎゃ': ['ぎゃく', 'gyaku', 'opposite'], 'ぎゅ': ['ぎゅうにく', 'gyuuniku', 'beef'], 'ぎょ': ['きんぎょ', 'kingyo', 'goldfish'],
      'じゃ': ['じゃあ', 'jaa', 'well then'], 'じゅ': ['じゅう', 'juu', 'ten'], 'じょ': ['じょうず', 'jouzu', 'skillful'],
      'びゃ': ['びゃくや', 'byakuya', 'midnight sun'], 'びゅ': ['ごびゅう', 'gobyuu', 'error'], 'びょ': ['びょういん', 'byouin', 'hospital'],
      'ぴゃ': ['ろっぴゃく', 'roppyaku', 'six hundred'], 'ぴゅ': ['ぴゅー', 'pyuu', 'whoosh'], 'ぴょ': ['はっぴょう', 'happyou', 'presentation']
    },
    k: {
      'ア': ['アイス', 'aisu', 'ice cream'], 'イ': ['インク', 'inku', 'ink'], 'ウ': ['ウサギ', 'usagi', 'rabbit'],
      'エ': ['エアコン', 'eakon', 'air conditioner'], 'オ': ['オレンジ', 'orenji', 'orange'],
      'カ': ['カメラ', 'kamera', 'camera'], 'キ': ['キー', 'kii', 'key'], 'ク': ['クラス', 'kurasu', 'class'],
      'ケ': ['ケーキ', 'keeki', 'cake'], 'コ': ['コーヒー', 'koohii', 'coffee'],
      'サ': ['サラダ', 'sarada', 'salad'], 'シ': ['シャツ', 'shatsu', 'shirt'], 'ス': ['スープ', 'suupu', 'soup'],
      'セ': ['セーター', 'seetaa', 'sweater'], 'ソ': ['ソファー', 'sofaa', 'sofa'],
      'タ': ['タクシー', 'takushii', 'taxi'], 'チ': ['チーズ', 'chiizu', 'cheese'], 'ツ': ['ツアー', 'tsuaa', 'tour'],
      'テ': ['テスト', 'tesuto', 'test'], 'ト': ['トマト', 'tomato', 'tomato'],
      'ナ': ['ナイフ', 'naifu', 'knife'], 'ニ': ['ニュース', 'nyuusu', 'news'], 'ヌ': ['カヌー', 'kanuu', 'canoe'],
      'ネ': ['ネクタイ', 'nekutai', 'necktie'], 'ノ': ['ノート', 'nooto', 'notebook'],
      'ハ': ['ハンバーガー', 'hanbaagaa', 'hamburger'], 'ヒ': ['ヒント', 'hinto', 'hint'], 'フ': ['フルーツ', 'furuutsu', 'fruit'],
      'ヘ': ['ヘルメット', 'herumetto', 'helmet'], 'ホ': ['ホテル', 'hoteru', 'hotel'],
      'マ': ['マンガ', 'manga', 'manga'], 'ミ': ['ミルク', 'miruku', 'milk'], 'ム': ['ゲーム', 'geemu', 'game'],
      'メ': ['メニュー', 'menyuu', 'menu'], 'モ': ['メモ', 'memo', 'memo'],
      'ヤ': ['タイヤ', 'taiya', 'tire'], 'ユ': ['ユニフォーム', 'yunifoomu', 'uniform'], 'ヨ': ['ヨーグルト', 'yooguruto', 'yogurt'],
      'ラ': ['ラーメン', 'raamen', 'ramen'], 'リ': ['リズム', 'rizumu', 'rhythm'], 'ル': ['ルール', 'ruuru', 'rule'],
      'レ': ['レモン', 'remon', 'lemon'], 'ロ': ['ロボット', 'robotto', 'robot'],
      'ワ': ['ワイン', 'wain', 'wine'], 'ヲ': ['ヲタク', 'wotaku', 'otaku (stylized)'], 'ン': ['パン', 'pan', 'bread'],
      'ガ': ['ガス', 'gasu', 'gas'], 'ギ': ['ギター', 'gitaa', 'guitar'], 'グ': ['グラス', 'gurasu', 'glass'],
      'ゲ': ['ゲーム', 'geemu', 'game'], 'ゴ': ['ゴルフ', 'gorufu', 'golf'],
      'ザ': ['ピザ', 'piza', 'pizza'], 'ジ': ['ジュース', 'juusu', 'juice'], 'ズ': ['ズボン', 'zubon', 'trousers'],
      'ゼ': ['ゼロ', 'zero', 'zero'], 'ゾ': ['リゾート', 'rizooto', 'resort'],
      'ダ': ['ダンス', 'dansu', 'dance'], 'ヂ': ['ヂ', 'ji/di', 'rare voiced chi'], 'ヅ': ['ヅ', 'zu/du', 'rare voiced tsu'],
      'デ': ['デパート', 'depaato', 'department store'], 'ド': ['ドア', 'doa', 'door'],
      'バ': ['バス', 'basu', 'bus'], 'ビ': ['ビール', 'biiru', 'beer'], 'ブ': ['ブーツ', 'buutsu', 'boots'],
      'ベ': ['ベッド', 'beddo', 'bed'], 'ボ': ['ボール', 'booru', 'ball'],
      'パ': ['パン', 'pan', 'bread'], 'ピ': ['ピアノ', 'piano', 'piano'], 'プ': ['プール', 'puuru', 'pool'],
      'ペ': ['ペン', 'pen', 'pen'], 'ポ': ['ポスト', 'posuto', 'mailbox'],
      'キャ': ['キャンプ', 'kyanpu', 'camp'], 'キュ': ['キュート', 'kyuuto', 'cute'], 'キョ': ['キョロキョロ', 'kyorokyoro', 'looking around'],
      'シャ': ['シャワー', 'shawaa', 'shower'], 'シュ': ['シュート', 'shuuto', 'shoot'], 'ショ': ['ショップ', 'shoppu', 'shop'],
      'チャ': ['チャンス', 'chansu', 'chance'], 'チュ': ['チューリップ', 'chuurippu', 'tulip'], 'チョ': ['チョコ', 'choko', 'chocolate'],
      'ニャ': ['ニャー', 'nyaa', 'meow'], 'ニュ': ['ニュース', 'nyuusu', 'news'], 'ニョ': ['ニョッキ', 'nyokki', 'gnocchi'],
      'ヒャ': ['ヒャッホー', 'hyahhoo', 'yahoo!'], 'ヒュ': ['ヒューズ', 'hyuuzu', 'fuse'], 'ヒョ': ['ヒョウ', 'hyou', 'leopard'],
      'ミャ': ['ミャンマー', 'myanmaa', 'Myanmar'], 'ミュ': ['ミュージック', 'myuujikku', 'music'], 'ミョ': ['ミョウガ', 'myouga', 'myoga ginger'],
      'リャ': ['リャマ', 'ryama', 'llama'], 'リュ': ['リュック', 'ryukku', 'backpack'], 'リョ': ['リョコウ', 'ryokou', 'travel'],
      'ギャ': ['ギャラリー', 'gyararii', 'gallery'], 'ギュ': ['ギュッと', 'gyutto', 'tightly'], 'ギョ': ['ギョウザ', 'gyouza', 'gyoza'],
      'ジャ': ['ジャケット', 'jaketto', 'jacket'], 'ジュ': ['ジュース', 'juusu', 'juice'], 'ジョ': ['ジョギング', 'jogingu', 'jogging'],
      'ビャ': ['ビャクダン', 'byakudan', 'sandalwood'], 'ビュ': ['ビュー', 'byuu', 'view'], 'ビョ': ['ビョウイン', 'byouin', 'hospital'],
      'ピャ': ['ピャー', 'pyaa', 'sound effect'], 'ピュ': ['ピュア', 'pyua', 'pure'], 'ピョ': ['ピョンピョン', 'pyonpyon', 'hopping']
    }
  };

  // Tricky Lookalike Sets per script — directly targets the #1 kana confusion points
  const LOOKALIKES = {
    h: [
      { id: 'h-ao', chars: ['あ', 'お'], title: 'あ vs お', tip: 'あ has a closed crossing loop with NO dot. お has a floating dot on the upper right.' },
      { id: 'h-nume', chars: ['ぬ', 'め'], title: 'ぬ vs め', tip: 'ぬ (noodles) ends in a curly pig-tail loop. め (eye) stops smoothly with no tail loop.' },
      { id: 'h-renewa', chars: ['れ', 'ね', 'わ'], title: 'れ vs ね vs わ', tip: 'れ kicks outward to the right. ね curls into a loop. わ curves gently inward like a round belly.' },
      { id: 'h-ruro', chars: ['る', 'ろ'], title: 'る vs ろ', tip: 'る holds a "ruby" loop at the bottom. ろ is a plain open road with no loop.' },
      { id: 'h-sakichi', chars: ['さ', 'き', 'ち'], title: 'さ vs き vs ち', tip: 'さ has ONE crossbar and curves left-to-right. き has TWO crossbars. ち curves right like a "5".' },
      { id: 'h-hahom', chars: ['は', 'ほ', 'ま'], title: 'は vs ほ vs ま', tip: 'は has a vertical left line + 1 crossbar. ほ has a vertical left line + 2 crossbars. ま has NO left vertical line.' },
      { id: 'h-iri', chars: ['い', 'り'], title: 'い vs り', tip: 'い is wide with a longer left stroke. り is tall and narrow with a longer right stroke curving inward.' },
      { id: 'h-tana', chars: ['た', 'な'], title: 'た vs な', tip: 'た looks like "t + ko" on the right. な has a floating dot above a bottom loop.' },
      { id: 'h-tsuu', chars: ['つ', 'う', 'ら'], title: 'つ vs う vs ら', tip: 'つ is a wide horizontal wave with no top mark. う has a top dash centered over a tall curve. ら has a sharp bend like a seated rabbit.' }
    ],
    k: [
      { id: 'k-shitsu', chars: ['シ', 'ツ'], title: 'シ vs ツ', tip: 'シ (shi) dots stack vertically on the LEFT and the stroke sweeps UP-RIGHT. ツ (tsu) dots sit side-by-side at the TOP and the stroke sweeps DOWN-LEFT.' },
      { id: 'k-nso', chars: ['ン', 'ソ'], title: 'ン vs ソ', tip: 'ン (n) has a flatter dot on the left and sweeps UP-RIGHT (like シ). ソ (so) has a steep dot on top and sweeps DOWN-LEFT (like ツ).' },
      { id: 'k-big4', chars: ['シ', 'ツ', 'ン', 'ソ'], title: 'The Big Four', tip: 'Remember the direction! シ & ン smile UP-RIGHT from the left. ツ & ソ rain DOWN-LEFT from the top.' },
      { id: 'k-kuketa', chars: ['ク', 'ケ', 'タ'], title: 'ク vs ケ vs タ', tip: 'ク has no crossbar. タ has a short dash tucked INSIDE. ケ has a horizontal roof extending past the left.' },
      { id: 'k-uwafura', chars: ['ウ', 'ワ', 'フ', 'ラ'], title: 'ウ vs ワ vs フ vs ラ', tip: 'フ is an open corner. ワ adds a left wall. ウ adds a top chimney to ワ. ラ puts a floating lid above フ.' },
      { id: 'k-koyuyoro', chars: ['コ', 'ユ', 'ヨ', 'ロ'], title: 'コ vs ユ vs ヨ vs ロ', tip: 'コ is open on the left. ヨ adds a middle bar to コ. ユ extends its bottom line past the corner. ロ is a closed box.' },
      { id: 'k-amamu', chars: ['ア', 'マ', 'ム'], title: 'ア vs マ vs ム', tip: 'ア curves smoothly down-left from the top. マ angles down to a center dot. ム sits on a flat triangle base.' },
      { id: 'k-namenu', chars: ['ナ', 'メ', 'ヌ'], title: 'ナ vs メ vs ヌ', tip: 'ナ is a crisp plus-sign curving slightly left. メ is a diagonal X-slash. ヌ starts with a flat top bar like a crossed 7.' },
      { id: 'k-chitemo', chars: ['チ', 'テ', 'モ'], title: 'チ vs テ vs モ', tip: 'チ has a slanted top stroke and curves left. テ has two flat horizontal bars. モ looks like hiragana も squared off with a bottom bend.' }
    ]
  };

  // Curated Real-Word Bank — every word uses ONLY kana in our table + っ/ッ (sokuon) + ー (long vowel).
  // [word, primaryRomaji, englishMeaning, optionalExtraAcceptedRomaji[]]
  const RAW_WORDS = {
    h: [
      // Vowels only (row 0)
      ['あい', 'ai', 'love'],
      ['あお', 'ao', 'blue'],
      ['いえ', 'ie', 'house'],
      ['うえ', 'ue', 'up / above'],
      ['いう', 'iu', 'to say'],
      // + K row (0..1)
      ['あか', 'aka', 'red'],
      ['あき', 'aki', 'autumn'],
      ['いけ', 'ike', 'pond'],
      ['えき', 'eki', 'station'],
      ['かお', 'kao', 'face'],
      ['こえ', 'koe', 'voice'],
      ['きく', 'kiku', 'to listen / chrysanthemum'],
      ['かく', 'kaku', 'to write'],
      ['いく', 'iku', 'to go'],
      ['ここ', 'koko', 'here'],
      // + S row (0..2)
      ['あさ', 'asa', 'morning'],
      ['あし', 'ashi', 'foot / leg'],
      ['いす', 'isu', 'chair'],
      ['うし', 'ushi', 'cow'],
      ['かさ', 'kasa', 'umbrella'],
      ['すし', 'sushi', 'sushi'],
      ['すき', 'suki', 'like / favorite'],
      ['せかい', 'sekai', 'world'],
      ['そこ', 'soko', 'there'],
      ['おかし', 'okashi', 'sweets / snacks'],
      // + T row (0..3)
      ['うた', 'uta', 'song'],
      ['くち', 'kuchi', 'mouth'],
      ['くつ', 'kutsu', 'shoes'],
      ['きた', 'kita', 'north'],
      ['つき', 'tsuki', 'moon'],
      ['たこ', 'tako', 'octopus / kite'],
      ['そと', 'soto', 'outside'],
      ['した', 'shita', 'below / under'],
      ['ちいさい', 'chiisai', 'small'],
      ['あつい', 'atsui', 'hot'],
      // + N row (0..4)
      ['いぬ', 'inu', 'dog'],
      ['ねこ', 'neko', 'cat'],
      ['にく', 'niku', 'meat'],
      ['なつ', 'natsu', 'summer'],
      ['くに', 'kuni', 'country'],
      ['なに', 'nani', 'what'],
      ['おかね', 'okane', 'money'],
      ['さかな', 'sakana', 'fish'],
      ['きのこ', 'kinoko', 'mushroom'],
      // + H row (0..5)
      ['はな', 'hana', 'flower / nose'],
      ['ひと', 'hito', 'person'],
      ['ふね', 'fune', 'boat / ship'],
      ['ほし', 'hoshi', 'star'],
      ['はし', 'hashi', 'chopsticks / bridge'],
      ['ふく', 'fuku', 'clothes'],
      ['ひくい', 'hikui', 'low'],
      // + M row (0..6)
      ['あめ', 'ame', 'rain / candy'],
      ['うみ', 'umi', 'sea'],
      ['かみ', 'kami', 'paper / hair'],
      ['くも', 'kumo', 'cloud / spider'],
      ['まち', 'machi', 'town'],
      ['みみ', 'mimi', 'ear'],
      ['むし', 'mushi', 'insect'],
      ['もの', 'mono', 'thing'],
      ['なまえ', 'namae', 'name'],
      ['のみもの', 'nomimono', 'drink'],
      // + Y row (0..7)
      ['やま', 'yama', 'mountain'],
      ['ゆき', 'yuki', 'snow'],
      ['ゆめ', 'yume', 'dream'],
      ['ふゆ', 'fuyu', 'winter'],
      ['へや', 'heya', 'room'],
      ['やすい', 'yasui', 'cheap'],
      ['よむ', 'yomu', 'to read'],
      ['やさい', 'yasai', 'vegetable'],
      // + R row (0..8)
      ['そら', 'sora', 'sky'],
      ['とり', 'tori', 'bird'],
      ['よる', 'yoru', 'night'],
      ['はる', 'haru', 'spring'],
      ['もり', 'mori', 'forest'],
      ['しろ', 'shiro', 'white'],
      ['くろ', 'kuro', 'black'],
      ['くるま', 'kuruma', 'car'],
      ['さくら', 'sakura', 'cherry blossom'],
      ['はれ', 'hare', 'sunny weather'],
      // + W & N rows (0..10)
      ['かわ', 'kawa', 'river'],
      ['わたし', 'watashi', 'I / me'],
      ['ほん', 'hon', 'book'],
      ['てんき', 'tenki', 'weather'],
      ['せんせい', 'sensei', 'teacher'],
      ['おんせん', 'onsen', 'hot spring'],
      ['にわ', 'niwa', 'garden'],
      ['みかん', 'mikan', 'mandarin orange'],
      // Dakuten & Handakuten (11..15)
      ['みず', 'mizu', 'water'],
      ['かぜ', 'kaze', 'wind'],
      ['かぎ', 'kagi', 'key'],
      ['ごはん', 'gohan', 'rice / meal'],
      ['かぞく', 'kazoku', 'family'],
      ['じかん', 'jikan', 'time'],
      ['ともだち', 'tomodachi', 'friend'],
      ['まど', 'mado', 'window'],
      ['かばん', 'kaban', 'bag'],
      ['たべる', 'taberu', 'to eat'],
      ['りんご', 'ringo', 'apple'],
      ['げんき', 'genki', 'healthy / lively'],
      ['てがみ', 'tegami', 'letter'],
      ['えんぴつ', 'enpitsu', 'pencil'],
      ['さんぽ', 'sanpo', 'walk / stroll'],
      ['てんぷら', 'tenpura', 'tempura', ['tempura']],
      ['だいがく', 'daigaku', 'university'],
      ['たまご', 'tamago', 'egg'],
      // Yoon combos & small っ (16..26)
      ['おちゃ', 'ocha', 'tea'],
      ['きょう', 'kyou', 'today', ['kyo']],
      ['しゃしん', 'shashin', 'photograph'],
      ['でんしゃ', 'densha', 'train'],
      ['りょこう', 'ryokou', 'travel', ['ryoko']],
      ['びょういん', 'byouin', 'hospital', ['byoin']],
      ['しゅみ', 'shumi', 'hobby'],
      ['ひゃく', 'hyaku', 'one hundred'],
      ['きんぎょ', 'kingyo', 'goldfish'],
      ['じょうず', 'jouzu', 'skillful', ['jozu']],
      ['ぎゅうにゅう', 'gyuunyuu', 'milk', ['gyunyu']],
      ['きって', 'kitte', 'postage stamp'],
      ['きっぷ', 'kippu', 'ticket'],
      ['がっこう', 'gakkou', 'school', ['gakko']],
      ['ざっし', 'zasshi', 'magazine'],
      ['ちょっと', 'chotto', 'a little / wait a moment']
    ],
    k: [
      // Vowels + K (0..1)
      ['エア', 'ea', 'air'],
      ['アイ', 'ai', 'eye / AI'],
      ['ウエア', 'uea', 'wear / sportswear'],
      ['カー', 'kaa', 'car', ['ka']],
      ['キー', 'kii', 'key', ['ki']],
      ['ケーキ', 'keeki', 'cake', ['keki']],
      ['ケア', 'kea', 'care'],
      ['ココア', 'kokoa', 'cocoa'],
      // + S (0..2)
      ['アイス', 'aisu', 'ice cream'],
      ['キス', 'kisu', 'kiss'],
      ['スキー', 'sukii', 'ski', ['suki']],
      ['ソース', 'soosu', 'sauce', ['sosu']],
      ['ケース', 'keesu', 'case', ['kesu']],
      ['サイズ', 'saizu', 'size'],
      // + T (0..3)
      ['テスト', 'tesuto', 'test'],
      ['コート', 'kooto', 'coat', ['koto']],
      ['タクシー', 'takushii', 'taxi', ['takushi']],
      ['カット', 'katto', 'cut'],
      ['サイト', 'saito', 'website'],
      ['チケット', 'chiketto', 'ticket'],
      ['シート', 'shiito', 'seat / sheet', ['shito']],
      // + N (0..4)
      ['ノート', 'nooto', 'notebook', ['noto']],
      ['テニス', 'tenisu', 'tennis'],
      ['ネクタイ', 'nekutai', 'necktie'],
      ['ツナ', 'tsuna', 'tuna'],
      ['カヌー', 'kanuu', 'canoe', ['kanu']],
      // + H (0..5)
      ['コーヒー', 'koohii', 'coffee', ['kohi']],
      ['ナイフ', 'naifu', 'knife'],
      ['ヒーター', 'hiitaa', 'heater', ['hita']],
      ['ハニー', 'hanii', 'honey', ['hani']],
      // + M (0..6)
      ['トマト', 'tomato', 'tomato'],
      ['メモ', 'memo', 'memo'],
      ['マスク', 'masuku', 'mask'],
      ['スマホ', 'sumaho', 'smartphone'],
      ['チーム', 'chiimu', 'team', ['chimu']],
      ['ハム', 'hamu', 'ham'],
      ['ホーム', 'hoomu', 'platform / home', ['homu']],
      // + Y (0..7)
      ['タイヤ', 'taiya', 'tire'],
      ['ヨガ', 'yoga', 'yoga'],
      ['ヨット', 'yotto', 'yacht'],
      ['カヤック', 'kayakku', 'kayak'],
      // + R (0..8)
      ['カメラ', 'kamera', 'camera'],
      ['ホテル', 'hoteru', 'hotel'],
      ['クラス', 'kurasu', 'class'],
      ['ミルク', 'miruku', 'milk'],
      ['カレー', 'karee', 'curry', ['kare']],
      ['セーター', 'seetaa', 'sweater', ['seta']],
      ['ルール', 'ruuru', 'rule', ['ruru']],
      ['レストラン', 'resutoran', 'restaurant'],
      ['フルーツ', 'furuutsu', 'fruit', ['furutsu']],
      // + W & N (0..10)
      ['ラーメン', 'raamen', 'ramen', ['ramen']],
      ['レモン', 'remon', 'lemon'],
      ['ワイン', 'wain', 'wine'],
      ['アニメ', 'anime', 'anime'],
      ['エアコン', 'eakon', 'air conditioner'],
      ['インク', 'inku', 'ink'],
      ['ヒント', 'hinto', 'hint'],
      ['タオル', 'taoru', 'towel'],
      ['タワー', 'tawaa', 'tower', ['tawa']],
      ['ワーク', 'waaku', 'work', ['waku']],
      ['ワニ', 'wani', 'crocodile'],
      ['マンション', 'manshon', 'apartment'],
      // Dakuten & Handakuten (11..15)
      ['テレビ', 'terebi', 'television'],
      ['バス', 'basu', 'bus'],
      ['パン', 'pan', 'bread'],
      ['ペン', 'pen', 'pen'],
      ['ピザ', 'piza', 'pizza'],
      ['パスタ', 'pasuta', 'pasta'],
      ['サラダ', 'sarada', 'salad'],
      ['バナナ', 'banana', 'banana'],
      ['ピアノ', 'piano', 'piano'],
      ['ギター', 'gitaa', 'guitar', ['gita']],
      ['ゲーム', 'geemu', 'game', ['gemu']],
      ['マンガ', 'manga', 'manga'],
      ['ビール', 'biiru', 'beer', ['biru']],
      ['ドア', 'doa', 'door'],
      ['ベッド', 'beddo', 'bed'],
      ['チーズ', 'chiizu', 'cheese', ['chizu']],
      ['スープ', 'suupu', 'soup', ['supu']],
      ['プール', 'puuru', 'swimming pool', ['puru']],
      ['スーパー', 'suupaa', 'supermarket', ['supa']],
      ['コンビニ', 'konbini', 'convenience store'],
      ['デパート', 'depaato', 'department store', ['depato']],
      ['パソコン', 'pasokon', 'personal computer'],
      ['ロボット', 'robotto', 'robot'],
      ['オレンジ', 'orenji', 'orange'],
      ['ダンス', 'dansu', 'dance'],
      ['ゴルフ', 'gorufu', 'golf'],
      ['サッカー', 'sakkaa', 'soccer', ['sakka']],
      ['ポスト', 'posuto', 'mailbox'],
      // Yoon combos (16..26)
      ['ニュース', 'nyuusu', 'news', ['nyusu']],
      ['メニュー', 'menyuu', 'menu', ['menyu']],
      ['ジュース', 'juusu', 'juice', ['jusu']],
      ['シャツ', 'shatsu', 'shirt'],
      ['シャワー', 'shawaa', 'shower', ['shawa']],
      ['ジャケット', 'jaketto', 'jacket'],
      ['チョコレート', 'chokoreeto', 'chocolate', ['chokoreto']],
      ['キャンプ', 'kyanpu', 'camp', ['kyampu']],
      ['ショップ', 'shoppu', 'shop'],
      ['リュック', 'ryukku', 'backpack'],
      ['チャンス', 'chansu', 'chance'],
      ['ジョギング', 'jogingu', 'jogging'],
      ['ミュージック', 'myuujikku', 'music', ['myujikku']]
    ]
  };

  // Build structured DATA array
  const DATA = RAW_ROWS.map(([id, name, group, hList, kList, rList, base, mark], ri) => {
    const cells = hList.map((hc, ci) => {
      if (!hc) return null;
      const [rm, alt] = rList[ci].split('/');
      const kc = kList[ci];
      return {
        h: hc,
        k: kc,
        r: rm,
        a: alt || null,
        ri,
        ci,
        group,
        mn: {
          h: MNEMONICS.h[hc] || null,
          k: MNEMONICS.k[kc] || null
        },
        pron: PRON_NOTES[rm] || null,
        ex: {
          h: EXAMPLES.h[hc] || null,
          k: EXAMPLES.k[kc] || null
        }
      };
    });
    return {
      id,
      name,
      group,
      voiced: group === 'voiced',
      yoon: group === 'yoon',
      base: base || null,
      mark: mark || null,
      cells
    };
  });

  const ALL = DATA.flatMap(r => r.cells.filter(Boolean));
  const BY_CHAR = { h: Object.create(null), k: Object.create(null) };
  ALL.forEach(c => {
    BY_CHAR.h[c.h] = c;
    BY_CHAR.k[c.k] = c;
  });

  // Auto-generate mnemonic for voiced & yoon cells when not explicit
  const BASE_ROW_MAP = Object.create(null);
  DATA.forEach(r => { BASE_ROW_MAP[r.id] = r; });

  DATA.forEach(row => {
    if (row.group === 'voiced') {
      const baseRow = BASE_ROW_MAP[row.base];
      row.cells.forEach((c, ci) => {
        if (!c) return;
        const bc = baseRow.cells[ci];
        ['h', 'k'].forEach(sc => {
          if (!c.mn[sc]) {
            const markName = row.mark === '゛' ? 'dakuten (゛)' : 'handakuten (゜)';
            c.mn[sc] = `${bc[sc]} (${bc.r}) + ${markName} shifts the sound from "${bc.r}" to "${c.r}".`;
          }
        });
      });
    } else if (row.group === 'yoon') {
      const baseRow = BASE_ROW_MAP[row.base];
      const baseICell = baseRow ? baseRow.cells[1] : null; // the "-i" column character
      const smallY = ['ゃ', 'ゅ', 'ょ'];
      const smallYK = ['ャ', 'ュ', 'ョ'];
      const smallR = ['ya', 'yu', 'yo'];
      row.cells.forEach((c, ci) => {
        if (!c) return;
        ['h', 'k'].forEach(sc => {
          if (!c.mn[sc] && baseICell) {
            const sy = sc === 'h' ? smallY[ci] : smallYK[ci];
            c.mn[sc] = `${baseICell[sc]} (${baseICell.r}) + small ${sy} (${smallR[ci]}) blends smoothly into one syllable: "${c.r}".`;
          }
        });
      });
    }
  });

  // Build lookalike adjacency map per script for smart distractors & detail hints
  const CONFUSE_MAP = { h: Object.create(null), k: Object.create(null) };
  ['h', 'k'].forEach(sc => {
    LOOKALIKES[sc].forEach(group => {
      group.chars.forEach(ch => {
        if (!CONFUSE_MAP[sc][ch]) CONFUSE_MAP[sc][ch] = new Set();
        group.chars.forEach(other => {
          if (other !== ch) CONFUSE_MAP[sc][ch].add(other);
        });
      });
    });
  });

  // Tokenize a Japanese word into kana cells + special markers (sokuon っ/ッ, long vowel ー)
  function tokenizeWord(word, script) {
    const map = BY_CHAR[script];
    const chars = [...word];
    const tokens = [];
    for (let i = 0; i < chars.length; i++) {
      const pair = i + 1 < chars.length ? chars[i] + chars[i + 1] : null;
      if (pair && map[pair]) {
        tokens.push({ type: 'kana', text: pair, cell: map[pair] });
        i++;
      } else if (map[chars[i]]) {
        tokens.push({ type: 'kana', text: chars[i], cell: map[chars[i]] });
      } else if (chars[i] === 'っ' || chars[i] === 'ッ') {
        tokens.push({ type: 'sokuon', text: chars[i], label: 'double next consonant' });
      } else if (chars[i] === 'ー') {
        tokens.push({ type: 'long', text: 'ー', label: 'hold previous vowel' });
      } else {
        tokens.push({ type: 'other', text: chars[i] });
      }
    }
    return tokens;
  }

  // Accepted alternative romaji readings for single kana
  const ALT_TABLE = {
    shi: ['si'],
    chi: ['ti'],
    tsu: ['tu'],
    fu: ['hu'],
    wo: ['o'],
    ji: ['zi'],
    n: ['nn', "n'"],
    sha: ['sya'], shu: ['syu'], sho: ['syo'],
    cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'],
    ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo']
  };

  function acceptedRomaji(cell) {
    const list = [cell.r];
    if (cell.a) list.push(cell.a);
    if (ALT_TABLE[cell.r]) list.push(...ALT_TABLE[cell.r]);
    return list;
  }

  // Build enriched WORDS arrays with exact token & row requirements
  const WORDS = { h: [], k: [] };
  ['h', 'k'].forEach(sc => {
    WORDS[sc] = RAW_WORDS[sc].map(([word, romaji, meaning, extraAlts]) => {
      const tokens = tokenizeWord(word, sc);
      const cellSet = new Set();
      const rowSet = new Set();
      let hasSokuon = false;
      let hasLong = false;
      let hasVoiced = false;
      let hasYoon = false;

      tokens.forEach(tk => {
        if (tk.type === 'kana') {
          cellSet.add(tk.cell);
          rowSet.add(tk.cell.ri);
          if (tk.cell.group === 'voiced') hasVoiced = true;
          if (tk.cell.group === 'yoon') hasYoon = true;
        } else if (tk.type === 'sokuon') {
          hasSokuon = true;
          rowSet.add(3); // T row introduces つ/ツ
        } else if (tk.type === 'long') {
          hasLong = true;
        }
      });

      const alts = new Set([romaji.toLowerCase()]);
      if (extraAlts) extraAlts.forEach(a => alts.add(a.toLowerCase()));
      // Also accept common kunrei/hepburn variations automatically
      const variants = [
        romaji.replace(/shi/g, 'si'),
        romaji.replace(/chi/g, 'ti'),
        romaji.replace(/tsu/g, 'tu'),
        romaji.replace(/fu/g, 'hu'),
        romaji.replace(/ji/g, 'zi'),
        romaji.replace(/ou/g, 'o'),
        romaji.replace(/uu/g, 'u'),
        romaji.replace(/aa/g, 'a'),
        romaji.replace(/ii/g, 'i'),
        romaji.replace(/ee/g, 'e'),
        romaji.replace(/oo/g, 'o')
      ];
      variants.forEach(v => alts.add(v.toLowerCase()));

      const maxRow = rowSet.size ? Math.max(...rowSet) : 0;
      const tier = (hasYoon || hasSokuon) ? 'combos' : hasVoiced ? 'voiced' : 'basic';

      return {
        word,
        romaji,
        meaning,
        alts: [...alts],
        tokens,
        cells: [...cellSet],
        rows: [...rowSet],
        maxRow,
        tier,
        hasSokuon,
        hasLong,
        hasVoiced,
        hasYoon
      };
    });
  });

  function normalizeRomaji(raw) {
    return raw
      .trim()
      .toLowerCase()
      .replace(/[\s'-]+/g, '')
      .replace(/ā/g, 'aa')
      .replace(/ī/g, 'ii')
      .replace(/ū/g, 'uu')
      .replace(/ē/g, 'ee')
      .replace(/ō/g, 'ou')
      .replace(/sya/g, 'sha').replace(/syu/g, 'shu').replace(/syo/g, 'sho')
      .replace(/tya/g, 'cha').replace(/tyu/g, 'chu').replace(/tyo/g, 'cho')
      .replace(/cya/g, 'cha').replace(/cyu/g, 'chu').replace(/cyo/g, 'cho')
      .replace(/zya/g, 'ja').replace(/zyu/g, 'ju').replace(/zyo/g, 'jo')
      .replace(/jya/g, 'ja').replace(/jyu/g, 'ju').replace(/jyo/g, 'jo')
      .replace(/si/g, 'shi')
      .replace(/ti/g, 'chi')
      .replace(/tu/g, 'tsu')
      .replace(/hu/g, 'fu')
      .replace(/zi/g, 'ji')
      .replace(/m([pbm])/g, 'n$1');
  }

  function matchesWordInput(wordObj, rawInput) {
    const clean = normalizeRomaji(rawInput);
    if (!clean) return false;
    if (wordObj.alts.includes(clean)) return true;
    const base = normalizeRomaji(wordObj.romaji);
    if (clean === base) return true;
    // Allow single-vowel shorthand when Katakana long-vowel mark (ー) is present
    if (wordObj.hasLong) {
      const shortClean = clean.replace(/([aiueo])\1+/g, '$1');
      const shortBase = base.replace(/([aiueo])\1+/g, '$1');
      if (shortClean === shortBase) return true;
    }
    return false;
  }

  global.KANA_DATA = {
    DATA,
    ALL,
    BY_CHAR,
    BASE_ROW_MAP,
    LOOKALIKES,
    CONFUSE_MAP,
    WORDS,
    VOWELS: ['a', 'i', 'u', 'e', 'o'],
    VOWEL_COLORS: ['#6db33f', '#3ec1c9', '#ff5f5f', '#f5b800', '#7e57c2'],
    YOON_COLS: ['ya', 'yu', 'yo'],
    YOON_COLORS: ['#6db33f', '#ff5f5f', '#7e57c2'],
    NAMES: { h: 'Hiragana', k: 'Katakana' },
    acceptedRomaji,
    tokenizeWord,
    normalizeRomaji,
    matchesWordInput
  };
})(window);
