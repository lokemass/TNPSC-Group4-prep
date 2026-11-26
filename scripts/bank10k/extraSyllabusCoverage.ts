import { QuestionBuilder, pickDistractors, toTamilNumeral } from './helpers';

export function addExtraSyllabusCoverage(qb: QuestionBuilder): void {
  // ============================================================================
  // A. EXTRA GENERAL TAMIL (~550+ Authentic TNPSC Group 4 MCQs)
  // ============================================================================

  // A1. தமிழ் அறிஞர்கள் — இயற்பெயர் & சிறப்புப் பெயர் (38 Scholars × 2 = 76 Qs)
  const tamilScholars: Array<[string, string, string]> = [
    ['மகாகவி பாரதியார்', 'சுப்பிரமணியன்', 'தேசியக் கவி / முண்டாசுக் கவிஞர்'],
    ['பாவேந்தர் பாரதிதாசன்', 'சுப்புரத்தினம்', 'புரட்சிக் கவிஞர்'],
    ['சுரதா', 'இராசகோபாலன்', 'உவமைக் கவிஞர்'],
    ['முடியரசன்', 'துரைராசு', 'திராவிட நாட்டின் வானம்பாடி'],
    ['வாணிதாசன்', 'அரங்கசாமி (எத்திராசலு)', 'தமிழகத்தின் வேர்ட்ஸ்வொர்த்'],
    ['கண்ணதாசன்', 'முத்தையா', 'கவியரசு'],
    ['புதுமைப்பித்தன்', 'சொ. விருத்தாசலம்', 'சிறுகதை மன்னன்'],
    ['கல்கி', 'ரா. கிருஷ்ணமூர்த்தி', 'தமிழ்நாட்டின் வால்டர் ஸ்காட்'],
    ['பாவலரேறு பெருஞ்சித்திரனார்', 'துரை. மாணிக்கம்', 'தனித்தமிழ் இயக்கப் பாவலர்'],
    ['மறைமலையடிகள்', 'சுவாமி வேதாசலம்', 'தனித்தமிழ் இயக்கத்தின் தந்தை'],
    ['உ.வே. சாமிநாதையர்', 'வேங்கடரத்தினம்', 'தமிழ்த்தாத்தா'],
    ['திரு.வி. கலியாணசுந்தரனார்', 'திருவாரூர் விருத்தாசலம் கலியாணசுந்தரனார்', 'தமிழ்த்தென்றல்'],
    ['ரா.பி. சேதுப்பிள்ளை', 'இராமலிங்கம் பிள்ளை சேதுப்பிள்ளை', 'சொல்லின் செல்வர்'],
    ['காளமேகப் புலவர்', 'வரதன்', 'ஆசுகவி'],
    ['கவிமணி தேசிக விநாயகம் பிள்ளை', 'சிவதாணுப் பிள்ளை மகன் தேசிக விநாயகம்', 'கவிமணி'],
    ['நாமக்கல் கவிஞர்', 'வெ. இராமலிங்கம் பிள்ளை', 'காந்தியக் கவிஞர் / தமிழக முதல் அரசவைக் கவிஞர்'],
    ['கல்யாண்ஜி (வண்ணதாசன்)', 'கல்யாணசுந்தரம்', 'சாகித்திய அகாதெமி விருது பெற்ற சிறுகதை ஆசிரியர்'],
    ['அப்துல் ரகுமான்', 'சையது அப்துல் ரகுமான்', 'கவிக்கோ'],
    ['பட்டுக்கோட்டை கல்யாணசுந்தரம்', 'கல்யாணசுந்தரம்', 'மக்கள் கவிஞர்'],
    ['வள்ளலார்', 'இராமலிங்க அடிகளார்', 'புரட்சித் துறவி / புதுநெறி கண்ட புலவர்'],
    ['வீரமாமுனிவர்', 'கான்ஸ்டான்டைன் ஜோசப் பெஸ்கி', 'தமிழ் உரைநடையின் தந்தை / சதுரகராதி ஆசிரியர்'],
    ['ஜி.யு. போப்', 'ஜார்ஜ் உக்ளோ போப்', 'தமிழ் மாணவன்'],
    ['கால்டுவெல்', 'ராபர்ட் கால்டுவெல்', 'திராவிட மொழிகளின் ஒப்பிலக்கணத் தந்தை'],
    ['பரிதிமாற்கலைஞர்', 'வி.கோ. சூரியநாராயண சாஸ்திரியார்', 'திராவிட சாஸ்திரி / தமிழ் நாடகப் பேராசிரியர்'],
    ['பம்மல் சம்பந்த முதலியார்', 'சம்பந்த முதலியார்', 'தமிழ் நாடகத் தந்தை'],
    ['சங்கரதாஸ் சுவாமிகள்', 'சங்கரதாஸ்', 'தமிழ் நாடகத் தலைமையாசிரியர்'],
    ['கம்பர்', 'கம்பர் (திருவழுந்தூர்)', 'கவிச்சக்கரவர்த்தி / கல்வியில் பெரியவர்'],
    ['சேக்கிழார்', 'அருண்மொழித்தேவர்', 'தொண்டர் சீர் பரவுவார்'],
    ['திருநாவுக்கரசர்', 'மருள்நீக்கியார்', 'அப்பர் / தாண்டக வேந்தர் / வாகீசர்'],
    ['திருஞானசம்பந்தர்', 'ஆளுடைய பிள்ளை', 'திராவிட சிசு'],
    ['சுந்தரர்', 'நம்பியாரூரர்', 'வன்றொண்டர் / தம்பிரான் தோழர்'],
    ['மாணிக்கவாசகர்', 'திருவாதவூரார்', 'அழுது அடியடைந்த அன்பர்'],
    ['நம்மாழ்வார்', 'மாறன் / சடகோபன்', 'தமிழ் மாறன்'],
    ['ஆண்டாள்', 'கோதை நாச்சியார்', 'சூடிக்கொடுத்த சுடர்க்கொடி'],
    ['குலசேகராழ்வார்', 'கொல்லி காவலன்', 'பெருமாள் திருமொழி ஆசிரியர்'],
    ['இளங்கோவடிகள்', 'சேர இளவரசர் இளங்கோ', 'அடிகள் நீரே அருளுக எனப் போற்றப்பட்டவர்'],
    ['கபிலர்', 'சங்கப் புலவர் கபிலர்', 'குறிஞ்சிப் பாடுவதில் வல்லவர்'],
    ['கண்ணகி (சிலப்பதிகாரம்)', 'மாநாய்கன் மகள்', 'பத்தினித் தெய்வம்'],
  ];
  const scholarPool = tamilScholars.map((s) => s[0]);
  const realNamePool = tamilScholars.map((s) => s[1]);
  const epithetPool = tamilScholars.map((s) => s[2]);

  tamilScholars.forEach(([penName, realName, epithet], idx) => {
    qb.add(
      'General Tamil',
      'தமிழ் அறிஞர்கள் — சிறப்புப் பெயர்',
      `'${epithet}' என்று போற்றப்படும் தமிழ் அறிஞர் யார்?`,
      penName,
      pickDistractors(scholarPool, penName, idx + 1),
      `${penName} (இயற்பெயர்: ${realName}) '${epithet}' என்று போற்றப்படுகிறார்.`
    );
    qb.add(
      'General Tamil',
      'தமிழ் அறிஞர்கள் — இயற்பெயர்',
      `'${penName}' அவர்களின் இயற்பெயர் / வரலாற்று அடையாளம் எது?`,
      realName,
      pickDistractors(realNamePool, realName, idx + 4),
      `${penName} அவர்களின் இயற்பெயர் '${realName}' (சிறப்பு: ${epithet}).`
    );
    qb.add(
      'General Tamil',
      'தமிழ் அறிஞர்கள் — பட்டம்',
      `'${penName}' அவர்களுக்குப் பொருத்தமான சிறப்புப் பெயர் எது?`,
      epithet,
      pickDistractors(epithetPool, epithet, idx + 7),
      `${penName} — '${epithet}'.`
    );
  });

  // A2. திருக்குறள் அதிகாரங்கள் & முப்பால் (50 Major Chapters × 2 = 100 Qs)
  const kuralChapters: Array<[number, string, 'அறத்துப்பால்' | 'பொருட்பால்' | 'இன்பத்துப்பால்']> = [
    [1, 'கடவுள் வாழ்த்து', 'அறத்துப்பால்'], [2, 'வான்சிறப்பு', 'அறத்துப்பால்'], [3, 'நீத்தார் பெருமை', 'அறத்துப்பால்'],
    [4, 'அறன் வலியுறுத்தல்', 'அறத்துப்பால்'], [5, 'இல்வாழ்க்கை', 'அறத்துப்பால்'], [8, 'அன்புடைமை', 'அறத்துப்பால்'],
    [9, 'விருந்தோம்பல்', 'அறத்துப்பால்'], [10, 'இனியவை கூறல்', 'அறத்துப்பால்'], [11, 'செய்ந்நன்றி அறிதல்', 'அறத்துப்பால்'],
    [12, 'நடுவு நிலைமை', 'அறத்துப்பால்'], [13, 'அடக்கமுடைமை', 'அறத்துப்பால்'], [14, 'ஒழுக்கமுடைமை', 'அறத்துப்பால்'],
    [16, 'பொறையுடைமை', 'அறத்துப்பால்'], [17, 'அழுக்காறாமை', 'அறத்துப்பால்'], [20, 'பயனில சொல்லாமை', 'அறத்துப்பால்'],
    [22, 'ஒப்புரவறிதல்', 'அறத்துப்பால்'], [23, 'ஈகை', 'அறத்துப்பால்'], [24, 'புகழ்', 'அறத்துப்பால்'],
    [25, 'அருளுடைமை', 'அறத்துப்பால்'], [30, 'வாய்மை', 'அறத்துப்பால்'], [31, 'வெகுளாமை', 'அறத்துப்பால்'],
    [32, 'இன்னா செய்யாமை', 'அறத்துப்பால்'], [33, 'கொல்லாமை', 'அறத்துப்பால்'], [38, 'ஊழ்', 'அறத்துப்பால்'],
    [39, 'இறைமாட்சி', 'பொருட்பால்'], [40, 'கல்வி', 'பொருட்பால்'], [41, 'கல்லாமை', 'பொருட்பால்'],
    [42, 'கேள்வி', 'பொருட்பால்'], [43, 'அறிவுடைமை', 'பொருட்பால்'], [45, 'பெரியாரைத் துணைக்கோடல்', 'பொருட்பால்'],
    [47, 'தெரிந்து செயல்வகை', 'பொருட்பால்'], [49, 'காலமறிதல்', 'பொருட்பால்'], [50, 'இடனறிதல்', 'பொருட்பால்'],
    [55, 'செங்கோன்மை', 'பொருட்பால்'], [60, 'ஊக்கமுடைமை', 'பொருட்பால்'], [61, 'மடியின்மை', 'பொருட்பால்'],
    [62, 'ஆள்வினையுடைமை', 'பொருட்பால்'], [63, 'இடுக்கண் அழியாமை', 'பொருட்பால்'], [64, 'அமைச்சு', 'பொருட்பால்'],
    [65, 'சொல்வன்மை', 'பொருட்பால்'], [68, 'வினைசெயல்வகை', 'பொருட்பால்'], [69, 'தூது', 'பொருட்பால்'],
    [74, 'நாடு', 'பொருட்பால்'], [75, 'அரண்', 'பொருட்பால்'], [79, 'நட்பு', 'பொருட்பால்'],
    [80, 'நட்பாராய்தல்', 'பொருட்பால்'], [95, 'மருந்து', 'பொருட்பால்'], [100, 'பண்புடைமை', 'பொருட்பால்'],
    [104, 'உழவு', 'பொருட்பால்'], [108, 'கயமை', 'பொருட்பால்'],
    [109, 'தகையணங்குறுத்தல்', 'இன்பத்துப்பால்'], [110, 'குறிப்பறிதல்', 'இன்பத்துப்பால்'],
    [113, 'காதற் சிறப்புரைத்தல்', 'இன்பத்துப்பால்'], [133, 'ஊடலுவகை', 'இன்பத்துப்பால்'],
  ];
  const chapNamePool = kuralChapters.map((c) => c[1]);
  kuralChapters.forEach(([num, title, paal], idx) => {
    qb.add(
      'General Tamil',
      'திருக்குறள் — அதிகாரம் & பால்',
      `திருக்குறளில் '${title}' என்ற அதிகாரம் எந்தப் பாலில் இடம்பெற்றுள்ளது?`,
      paal,
      ['அறத்துப்பால்', 'பொருட்பால்', 'இன்பத்துப்பால்', 'பாயிரப்பால்'].filter((p) => p !== paal),
      `'${title}' திருக்குறளின் ${num}-ஆம் அதிகாரம் ஆகும்; இது ${paal} பிரிவில் உள்ளது.`
    );
    qb.add(
      'General Tamil',
      'திருக்குறள் — அதிகார வரிசை',
      `திருக்குறளின் ${num}-ஆம் அதிகாரத்தின் பெயர் என்ன?`,
      title,
      pickDistractors(chapNamePool, title, idx + 3),
      `திருக்குறளின் ${num}-ஆம் அதிகாரம் '${title}' (${paal}).`
    );
  });

  // A3. தாவர இலைப்பெயர்கள், பூவின் ஏழு நிலைகள், தொகுப்புப் பெயர்கள் & மாத்திரை (75 Qs)
  const plantLeaves: Array<[string, string]> = [
    ['ஆல், அரசு, மா, பலா, வாழை', 'இலை'],
    ['அகத்தி, பசலை, முருங்கை', 'கீரை'],
    ['அருகு, கோரை', 'புல்'],
    ['நெல், வரகு', 'தாள்'],
    ['மல்லி', 'தழை'],
    ['சப்பாத்திக்கள்ளி, தாழை', 'மடல்'],
    ['கரும்பு, நாணல்', 'தோகை'],
    ['பனை, தென்னை', 'ஓலை'],
    ['கமுகு (பாக்கு)', 'கூந்தல்'],
    ['பூவின் தோற்ற நிலை (1-ஆம் நிலை)', 'அரும்பு'],
    ['பூ விரியத் தொடங்கும் நிலை (2-ஆம் நிலை)', 'மொட்டு'],
    ['பூவின் இதழ்கள் விரியும் நிலை (3-ஆம் நிலை)', 'முகை'],
    ['பூ நன்கு மலர்ந்த நிலை (4-ஆம் நிலை)', 'மலர்'],
    ['பூ கீழே விழும் நிலை (5-ஆம் நிலை)', 'அலர்'],
    ['பூ வாடிய நிலை (6-ஆம் நிலை)', 'வீ'],
    ['பூ செம்மல் ஆன இறுதி நிலை (7-ஆம் நிலை)', 'செம்மல்'],
  ];
  const leafAnsPool = Array.from(new Set(plantLeaves.map((p) => p[1])));
  plantLeaves.forEach(([item, ans], idx) => {
    qb.add('General Tamil', 'சொல் வளம் — தாவர உறுப்பு & பூ நிலை', `தமிழ் மரபின்படி '${item}' என்பதற்குரிய சரியான சொல் எது?`, ans, pickDistractors(leafAnsPool, ans, idx + 1), `பாவாணர் தமிழ் மரபுப்படி '${item}' → '${ans}'.`);
  });

  // A4. Additional Tamil Numerals (505..995 step 5 = 99 numbers × 2 = 198 Qs)
  const bigTamilNums: number[] = [];
  for (let n = 505; n <= 995; n += 5) bigTamilNums.push(n);
  const bigTaSyms = bigTamilNums.map((n) => toTamilNumeral(n));
  bigTamilNums.forEach((n, idx) => {
    const sym = toTamilNumeral(n);
    qb.add(
      'General Tamil',
      'தமிழ் எண்கள் — உயர் எண்கள்',
      `'${n}' என்ற எண்ணுக்குரிய தமிழ் எண் எது?`,
      sym,
      pickDistractors(bigTaSyms, sym, idx + 2),
      `தமிழ் எண் முறையில் ${n} = '${sym}'.`
    );
    qb.add(
      'General Tamil',
      'தமிழ் எண்கள் — மதிப்பு அறிதல்',
      `'${sym}' என்ற தமிழ் எண் எதைக் குறிக்கிறது?`,
      String(n),
      [String(n + 5), String(n - 5), String(n + 10)],
      `'${sym}' = ${n}.`
    );
  });

  // ============================================================================
  // B. EXTRA GENERAL ENGLISH (~460+ Authentic TNPSC Group 4 MCQs)
  // ============================================================================

  // B1. Irregular Verbs (Past Tense & Past Participle) — 90 essential verbs × 2 = 180 Qs
  const irregularVerbs: Array<[string, string, string]> = [
    ['Arise', 'Arose', 'Arisen'], ['Awake', 'Awoke', 'Awoken'], ['Bear', 'Bore', 'Borne'],
    ['Beat', 'Beat', 'Beaten'], ['Become', 'Became', 'Become'], ['Begin', 'Began', 'Begun'],
    ['Bend', 'Bent', 'Bent'], ['Bind', 'Bound', 'Bound'], ['Bite', 'Bit', 'Bitten'],
    ['Bleed', 'Bled', 'Bled'], ['Blow', 'Blew', 'Blown'], ['Break', 'Broke', 'Broken'],
    ['Bring', 'Brought', 'Brought'], ['Build', 'Built', 'Built'], ['Buy', 'Bought', 'Bought'],
    ['Catch', 'Caught', 'Caught'], ['Choose', 'Chose', 'Chosen'], ['Cling', 'Clung', 'Clung'],
    ['Come', 'Came', 'Come'], ['Creep', 'Crept', 'Crept'], ['Deal', 'Dealt', 'Dealt'],
    ['Dig', 'Dug', 'Dug'], ['Do', 'Did', 'Done'], ['Draw', 'Drew', 'Drawn'],
    ['Drink', 'Drank', 'Drunk'], ['Drive', 'Drove', 'Driven'], ['Eat', 'Ate', 'Eaten'],
    ['Fall', 'Fell', 'Fallen'], ['Feed', 'Fed', 'Fed'], ['Feel', 'Felt', 'Felt'],
    ['Fight', 'Fought', 'Fought'], ['Find', 'Found', 'Found'], ['Flee', 'Fled', 'Fled'],
    ['Fly', 'Flew', 'Flown'], ['Forbid', 'Forbade', 'Forbidden'], ['Forget', 'Forgot', 'Forgotten'],
    ['Forgive', 'Forgave', 'Forgiven'], ['Freeze', 'Froze', 'Frozen'], ['Get', 'Got', 'Gotten'],
    ['Give', 'Gave', 'Given'], ['Go', 'Went', 'Gone'], ['Grind', 'Ground', 'Ground'],
    ['Grow', 'Grew', 'Grown'], ['Hang (object)', 'Hung', 'Hung'], ['Hear', 'Heard', 'Heard'],
    ['Hide', 'Hid', 'Hidden'], ['Hold', 'Held', 'Held'], ['Keep', 'Kept', 'Kept'],
    ['Kneel', 'Knelt', 'Knelt'], ['Know', 'Knew', 'Known'], ['Lay (place)', 'Laid', 'Laid'],
    ['Lead', 'Led', 'Led'], ['Leave', 'Left', 'Left'], ['Lend', 'Lent', 'Lent'],
    ['Lie (recline)', 'Lay', 'Lain'], ['Lose', 'Lost', 'Lost'], ['Make', 'Made', 'Made'],
    ['Mean', 'Meant', 'Meant'], ['Meet', 'Met', 'Met'], ['Pay', 'Paid', 'Paid'],
    ['Ride', 'Rode', 'Ridden'], ['Ring', 'Rang', 'Rung'], ['Rise', 'Rose', 'Risen'],
    ['Run', 'Ran', 'Run'], ['Say', 'Said', 'Said'], ['See', 'Saw', 'Seen'],
    ['Seek', 'Sought', 'Sought'], ['Sell', 'Sold', 'Sold'], ['Send', 'Sent', 'Sent'],
    ['Shake', 'Shook', 'Shaken'], ['Shine', 'Shone', 'Shone'], ['Shoot', 'Shot', 'Shot'],
    ['Show', 'Showed', 'Shown'], ['Shrink', 'Shrank', 'Shrunk'], ['Sing', 'Sang', 'Sung'],
    ['Sink', 'Sank', 'Sunk'], ['Sit', 'Sat', 'Sat'], ['Sleep', 'Slept', 'Slept'],
    ['Slide', 'Slid', 'Slid'], ['Speak', 'Spoke', 'Spoken'], ['Spend', 'Spent', 'Spent'],
    ['Spring', 'Sprang', 'Sprung'], ['Stand', 'Stood', 'Stood'], ['Steal', 'Stole', 'Stolen'],
    ['Stick', 'Stuck', 'Stuck'], ['Sting', 'Stung', 'Stung'], ['Stride', 'Strode', 'Stridden'],
    ['Strike', 'Struck', 'Struck'], ['Swear', 'Swore', 'Sworn'], ['Sweep', 'Swept', 'Swept'],
    ['Swim', 'Swam', 'Swum'], ['Swing', 'Swung', 'Swung'], ['Take', 'Took', 'Taken'],
    ['Teach', 'Taught', 'Taught'], ['Tear', 'Tore', 'Torn'], ['Tell', 'Told', 'Told'],
    ['Think', 'Thought', 'Thought'], ['Throw', 'Threw', 'Thrown'], ['Understand', 'Understood', 'Understood'],
    ['Wake', 'Woke', 'Woken'], ['Wear', 'Wore', 'Worn'], ['Weave', 'Wove', 'Woven'],
    ['Weep', 'Wept', 'Wept'], ['Win', 'Won', 'Won'], ['Write', 'Wrote', 'Written'],
  ];
  const v2Pool = Array.from(new Set(irregularVerbs.map((v) => v[1])));
  const v3Pool = Array.from(new Set(irregularVerbs.map((v) => v[2])));
  irregularVerbs.forEach(([v1, v2, v3], idx) => {
    qb.add(
      'General English',
      'Grammar — Verb Forms (Past Tense)',
      `What is the Simple Past Tense (V2) form of the verb '${v1}'?`,
      v2,
      pickDistractors(v2Pool, v2, idx + 1),
      `The principal parts of '${v1}' are: ${v1} (V1) – ${v2} (V2) – ${v3} (V3).`
    );
    qb.add(
      'General English',
      'Grammar — Verb Forms (Past Participle)',
      `What is the Past Participle (V3) form of the verb '${v1}'?`,
      v3,
      pickDistractors(v3Pool, v3, idx + 4),
      `The Past Participle (V3) of '${v1}' is '${v3}' (${v1} – ${v2} – ${v3}).`
    );
  });

  // B2. Prefixes & Antonym Formation (60 words)
  const prefixWords: Array<[string, string, string]> = [
    ['Possible', 'im-', 'Impossible'], ['Regular', 'ir-', 'Irregular'], ['Legal', 'il-', 'Illegal'],
    ['Responsible', 'ir-', 'Irresponsible'], ['Polite', 'im-', 'Impolite'], ['Visible', 'in-', 'Invisible'],
    ['Honest', 'dis-', 'Dishonest'], ['Agree', 'dis-', 'Disagree'], ['Obey', 'dis-', 'Disobey'],
    ['Appear', 'dis-', 'Disappear'], ['Happy', 'un-', 'Unhappy'], ['Able', 'un-', 'Unable'],
    ['Kind', 'un-', 'Unkind'], ['Fair', 'un-', 'Unfair'], ['Safe', 'un-', 'Unsafe'],
    ['Known', 'un-', 'Unknown'], ['Equal', 'un-', 'Unequal'], ['Certain', 'un-', 'Uncertain'],
    ['Correct', 'in-', 'Incorrect'], ['Complete', 'in-', 'Incomplete'], ['Direct', 'in-', 'Indirect'],
    ['Active', 'in-', 'Inactive'], ['Accurate', 'in-', 'Inaccurate'], ['Adequate', 'in-', 'Inadequate'],
    ['Capable', 'in-', 'Incapable'], ['Convenient', 'in-', 'Inconvenient'], ['Dependent', 'in-', 'Independent'],
    ['Efficient', 'in-', 'Inefficient'], ['Formal', 'in-', 'Informal'], ['Justice', 'in-', 'Injustice'],
    ['Patient', 'im-', 'Impatient'], ['Mature', 'im-', 'Immature'], ['Mortal', 'im-', 'Immortal'],
    ['Moral', 'im-', 'Immoral'], ['Perfect', 'im-', 'Imperfect'], ['Pure', 'im-', 'Impure'],
    ['Proper', 'im-', 'Improper'], ['Balance', 'im-', 'Imbalance'], ['Mobile', 'im-', 'Immobile'],
    ['Literate', 'il-', 'Illiterate'], ['Logical', 'il-', 'Illogical'], ['Legible', 'il-', 'Illegible'],
    ['Rational', 'ir-', 'Irrational'], ['Relevant', 'ir-', 'Irrelevant'], ['Reversible', 'ir-', 'Irreversible'],
    ['Understand', 'mis-', 'Misunderstand'], ['Behave', 'mis-', 'Misbehave'], ['Lead', 'mis-', 'Mislead'],
    ['Fortune', 'mis-', 'Misfortune'], ['Place', 'mis-', 'Misplace'], ['Quote', 'mis-', 'Misquote'],
    ['Sense', 'non-', 'Nonsense'], ['Violence', 'non-', 'Non-violence'], ['Stop', 'non-', 'Non-stop'],
    ['Connect', 'dis-', 'Disconnect'], ['Continue', 'dis-', 'Discontinue'], ['Courage', 'dis-', 'Discourage'],
    ['Loyal', 'dis-', 'Disloyal'], ['Respect', 'dis-', 'Disrespect'], ['Satisfied', 'dis-', 'Dissatisfied'],
  ];
  const prefPool = ['un-', 'in-', 'im-', 'il-', 'ir-', 'dis-', 'mis-', 'non-'];
  prefixWords.forEach(([root, pref, derived], idx) => {
    qb.add(
      'General English',
      'Word Formation — Prefixes',
      `Choose the correct negative prefix to form the opposite of '${root}':`,
      pref,
      pickDistractors(prefPool, pref, idx + 2),
      `Adding '${pref}' to '${root}' forms '${derived}'.`
    );
  });

  // B3. Homophones & Confusable Words (45 pairs)
  const homophones: Array<[string, string, string]> = [
    ['Stationary', 'Not moving / fixed in one place', 'Stationery (writing paper/pens)'],
    ['Stationery', 'Writing materials such as paper and pens', 'Stationary (not moving)'],
    ['Principal', 'Head of a school / main sum of money', 'Principle (a fundamental rule or belief)'],
    ['Principle', 'A fundamental truth, law, or moral rule', 'Principal (head of institution / main amount)'],
    ['Desert', 'Dry barren sandy region', 'Dessert (sweet dish served after a meal)'],
    ['Dessert', 'Sweet course served at the end of a meal', 'Desert (arid region)'],
    ['Accept', 'To receive willingly or agree to', 'Except (excluding / apart from)'],
    ['Except', 'Excluding or not including', 'Accept (receive willingly)'],
    ['Affect', 'To influence or produce a change in (verb)', 'Effect (result or consequence, noun)'],
    ['Effect', 'A result or consequence of an action (noun)', 'Affect (to influence, verb)'],
    ['Advice', 'Guidance or recommendation (noun)', 'Advise (to recommend, verb)'],
    ['Advise', 'To offer suggestions or counsel (verb)', 'Advice (noun)'],
    ['Complement', 'Something that completes or enhances another', 'Compliment (polite expression of praise)'],
    ['Compliment', 'A polite expression of praise or admiration', 'Complement (that which completes)'],
    ['Loose', 'Not tight or firmly fixed', 'Lose (to misplace or fail to win)'],
    ['Lose', 'To be deprived of or fail to win', 'Loose (not tight)'],
    ['Council', 'An advisory or legislative body of people', 'Counsel (advice or legal advisor)'],
    ['Counsel', 'Advice given formally or a legal advocate', 'Council (committee/assembly)'],
    ['Cite', 'To quote as evidence or example', 'Site (location) / Sight (vision)'],
    ['Site', 'A specific place or location for construction', 'Sight (vision) / Cite (quote)'],
    ['Sight', 'The faculty of seeing or a view', 'Site (location) / Cite (quote)'],
    ['Brake', 'Device used to slow down or stop a vehicle', 'Break (to shatter or pause)'],
    ['Coarse', 'Rough or harsh in texture', 'Course (path, route, or study programme)'],
    ['Dairy', 'Relating to milk and milk products', 'Diary (personal daily journal)'],
    ['Diary', 'A book for recording daily personal events', 'Dairy (milk farm/shop)'],
    ['Eminent', 'Famous and respected within a sphere', 'Imminent (about to happen very soon)'],
    ['Imminent', 'Likely to happen very soon', 'Eminent (distinguished)'],
    ['Peace', 'Freedom from disturbance or war', 'Piece (a part or portion of something)'],
    ['Plain', 'Simple / flat level land', 'Plane (aeroplane / flat geometric surface)'],
    ['Weather', 'Atmospheric conditions of a place', 'Whether (expressing doubt or choice)'],
    ['Whole', 'Entire or complete', 'Hole (a hollow opening)'],
    ['Tail', 'Rear appendage of an animal', 'Tale (a story or narrative)'],
    ['Tale', 'A fictional or true story', 'Tail (rear part of an animal)'],
    ['Weak', 'Lacking physical strength', 'Week (period of seven days)'],
    ['Flour', 'Powder obtained by grinding grain', 'Flower (blossom of a plant)'],
    ['Knight', 'Medieval mounted soldier of noble rank', 'Night (time of darkness)'],
    ['Sole', 'Only / underside of a shoe or foot', 'Soul (spiritual part of a human being)'],
    ['Steel', 'Strong alloy of iron and carbon', 'Steal (to take without permission)'],
    ['Waist', 'Part of human body below the ribs', 'Waste (unwanted material or misuse)'],
    ['Pray', 'To address a solemn request to God', 'Prey (animal hunted by a predator)'],
  ];
  const homoDescPool = homophones.map((h) => h[1]);
  homophones.forEach(([word, meaning, contrast], idx) => {
    qb.add(
      'General English',
      'Vocabulary — Homophones',
      `What is the exact meaning of the word '${word}'?`,
      meaning,
      pickDistractors(homoDescPool, meaning, idx + 3),
      `'${word}' means: ${meaning}. (Compare with: ${contrast}.)`
    );
  });

  // ============================================================================
  // C. EXTRA GENERAL STUDIES (~500+ Authentic TNPSC Group 4 MCQs)
  // ============================================================================

  // C1. Scientific Branches ("Study of ...") — 55 verified fields × 2 = 110 Qs
  const sciBranches: Array<[string, string]> = [
    ['Ornithology', 'Study of Birds'],
    ['Entomology', 'Study of Insects'],
    ['Ichthyology', 'Study of Fishes'],
    ['Herpetology', 'Study of Reptiles and Amphibians'],
    ['Mycology', 'Study of Fungi'],
    ['Phycology (Algology)', 'Study of Algae'],
    ['Virology', 'Study of Viruses'],
    ['Bacteriology', 'Study of Bacteria'],
    ['Cytology', 'Study of Cells'],
    ['Histology', 'Study of Tissues'],
    ['Cardiology', 'Study of Heart and its diseases'],
    ['Nephrology', 'Study of Kidneys'],
    ['Neurology', 'Study of Nervous System'],
    ['Ophthalmology', 'Study of Eyes'],
    ['Dermatology', 'Study of Skin'],
    ['Haematology', 'Study of Blood'],
    ['Osteology', 'Study of Bones'],
    ['Oncology', 'Study of Cancer and Tumours'],
    ['Hepatology', 'Study of Liver'],
    ['Endocrinology', 'Study of Endocrine Glands and Hormones'],
    ['Immunology', 'Study of Immune System'],
    ['Genetics', 'Study of Heredity and Variation'],
    ['Ecology', 'Study of Relationships between Organisms and Environment'],
    ['Taxonomy', 'Science of Classification of Organisms'],
    ['Palaeontology', 'Study of Fossils'],
    ['Seismology', 'Study of Earthquakes'],
    ['Meteorology', 'Study of Weather and Atmosphere'],
    ['Pedology', 'Study of Soils'],
    ['Petrology', 'Study of Rocks'],
    ['Limnology', 'Study of Freshwater Lakes and Ponds'],
    ['Oceanography', 'Study of Oceans and Seas'],
    ['Cartography', 'Art and Science of Map-Making'],
    ['Demography', 'Statistical Study of Human Populations'],
    ['Epigraphy', 'Study of Inscriptions'],
    ['Numismatics', 'Study of Coins and Currency'],
    ['Archaeology', 'Study of Past Human Cultures through Material Remains'],
    ['Anthropology', 'Study of Human Societies and Evolution'],
    ['Philology', 'Study of Language History and Written Texts'],
    ['Astronomy', 'Study of Celestial Bodies and the Universe'],
    ['Cosmology', 'Study of Origin and Evolution of the Universe'],
    ['Acoustics', 'Study of Sound'],
    ['Optics', 'Study of Light and Vision'],
    ['Cryogenics', 'Study of Production and Behaviour of Very Low Temperatures'],
    ['Metallurgy', 'Science of Extraction and Purification of Metals'],
    ['Apiculture', 'Rearing of Honey Bees'],
    ['Sericulture', 'Rearing of Silkworms for Silk Production'],
    ['Pisciculture', 'Breeding and Rearing of Fish'],
    ['Viticulture', 'Cultivation of Grapes'],
    ['Horticulture', 'Cultivation of Fruits, Vegetables and Flowers'],
    ['Floriculture', 'Cultivation of Flowering Plants'],
    ['Silviculture', 'Growing and Cultivation of Forest Trees'],
    ['Vermiculture', 'Cultivation of Earthworms for Composting'],
    ['Hydroponics', 'Growing Plants in Nutrient Water without Soil'],
    ['Gerontology', 'Study of Ageing and Old Age'],
    ['Toxicology', 'Study of Poisons and their Effects'],
  ];
  const branchNamePool = sciBranches.map((b) => b[0]);
  const branchDescPool = sciBranches.map((b) => b[1]);
  sciBranches.forEach(([branch, desc], idx) => {
    qb.add('General Studies', 'General Science — Branches of Study', `What is '${branch}' the study of?`, desc, pickDistractors(branchDescPool, desc, idx + 1), `${branch} is the ${desc.toLowerCase()}.`);
    qb.add('General Studies', 'General Science — Branches of Study', `The "${desc}" is scientifically known as:`, branch, pickDistractors(branchNamePool, branch, idx + 4), `${desc} is called ${branch}.`);
  });

  // C2. Diseases & Causative Pathogens (32 verified diseases × 2 = 64 Qs)
  const diseases: Array<[string, string, string]> = [
    ['Tuberculosis (TB)', 'Mycobacterium tuberculosis (Bacteria)', 'BCG Vaccine'],
    ['Typhoid Fever', 'Salmonella typhi (Bacteria)', 'Widal Test'],
    ['Cholera', 'Vibrio cholerae (Bacteria)', 'Contaminated water/food'],
    ['Tetanus (Lockjaw)', 'Clostridium tetani (Bacteria)', 'DPT Vaccine'],
    ['Diphtheria', 'Corynebacterium diphtheriae (Bacteria)', 'DPT Vaccine'],
    ['Leprosy (Hansen\'s Disease)', 'Mycobacterium leprae (Bacteria)', 'Multi-Drug Therapy (MDT)'],
    ['Plague', 'Yersinia pestis (Bacteria)', 'Transmitted by rat fleas'],
    ['Pneumonia', 'Streptococcus pneumoniae (Bacteria)', 'Affects alveoli of lungs'],
    ['Poliomyelitis (Polio)', 'Poliovirus (Virus)', 'Oral Polio Vaccine (OPV)'],
    ['Rabies (Hydrophobia)', 'Lyssavirus / Rabies virus (Virus)', 'Bite of infected dog/mammal'],
    ['Dengue Fever', 'Dengue Virus (Virus)', 'Transmitted by Aedes aegypti mosquito'],
    ['Chikungunya', 'Chikungunya Virus (Virus)', 'Transmitted by Aedes mosquito'],
    ['AIDS', 'HIV — Human Immunodeficiency Virus (Virus)', 'ELISA Test'],
    ['Hepatitis B', 'Hepatitis B Virus (Virus)', 'Affects the liver'],
    ['Measles (Rubeola)', 'Morbillivirus (Virus)', 'MMR Vaccine'],
    ['Chickenpox (Varicella)', 'Varicella-zoster virus (Virus)', 'Airborne/contact viral infection'],
    ['Influenza (Flu)', 'Influenza virus (Virus)', 'Respiratory viral infection'],
    ['Malaria', 'Plasmodium (Protozoa)', 'Transmitted by Female Anopheles mosquito'],
    ['Kala-azar (Visceral Leishmaniasis)', 'Leishmania donovani (Protozoa)', 'Transmitted by Sandfly'],
    ['Sleeping Sickness', 'Trypanosoma (Protozoa)', 'Transmitted by Tsetse fly'],
    ['Amoebiasis (Amoebic Dysentery)', 'Entamoeba histolytica (Protozoa)', 'Contaminated food/water'],
    ['Filariasis (Elephantiasis)', 'Wuchereria bancrofti (Helminth Worm)', 'Transmitted by Culex mosquito'],
    ['Ringworm (Tinea)', 'Trichophyton / Microsporum (Fungus)', 'Fungal skin infection'],
    ['Athlete\'s Foot', 'Tinea pedis (Fungus)', 'Fungal infection of feet'],
    ['Diabetes Mellitus', 'Deficiency of Insulin hormone (Pancreas)', 'Endocrine disorder'],
  ];
  const pathogenPool = diseases.map((d) => d[1]);
  const disNamePool = diseases.map((d) => d[0]);
  diseases.forEach(([dis, patho, note], idx) => {
    qb.add('General Studies', 'General Science — Human Diseases', `${dis} is caused by which pathogen / factor?`, patho, pickDistractors(pathogenPool, patho, idx + 2), `${dis} is caused by ${patho} (${note}).`);
    qb.add('General Studies', 'General Science — Human Diseases', `'${patho}' causes which human disease?`, dis, pickDistractors(disNamePool, dis, idx + 5), `${patho} is the causative agent of ${dis} (${note}).`);
  });

  // C3. World Countries, Capitals & Currencies (55 major countries × 2 = 110 Qs)
  const countries: Array<[string, string, string]> = [
    ['Japan', 'Tokyo', 'Japanese Yen'],
    ['China', 'Beijing', 'Renminbi (Yuan)'],
    ['South Korea', 'Seoul', 'South Korean Won'],
    ['Sri Lanka', 'Sri Jayawardenepura Kotte / Colombo', 'Sri Lankan Rupee'],
    ['Nepal', 'Kathmandu', 'Nepalese Rupee'],
    ['Bhutan', 'Thimphu', 'Ngultrum'],
    ['Bangladesh', 'Dhaka', 'Bangladeshi Taka'],
    ['Maldives', 'Malé', 'Maldivian Rufiyaa'],
    ['Myanmar', 'Naypyidaw', 'Myanmar Kyat'],
    ['Thailand', 'Bangkok', 'Thai Baht'],
    ['Singapore', 'Singapore', 'Singapore Dollar'],
    ['Malaysia', 'Kuala Lumpur', 'Malaysian Ringgit'],
    ['Indonesia', 'Jakarta', 'Indonesian Rupiah'],
    ['Vietnam', 'Hanoi', 'Vietnamese Dong'],
    ['Philippines', 'Manila', 'Philippine Peso'],
    ['Australia', 'Canberra', 'Australian Dollar'],
    ['New Zealand', 'Wellington', 'New Zealand Dollar'],
    ['United Kingdom', 'London', 'Pound Sterling'],
    ['France', 'Paris', 'Euro'],
    ['Germany', 'Berlin', 'Euro'],
    ['Italy', 'Rome', 'Euro'],
    ['Spain', 'Madrid', 'Euro'],
    ['Switzerland', 'Bern', 'Swiss Franc'],
    ['Russia', 'Moscow', 'Russian Ruble'],
    ['Ukraine', 'Kyiv', 'Ukrainian Hryvnia'],
    ['Norway', 'Oslo', 'Norwegian Krone'],
    ['Sweden', 'Stockholm', 'Swedish Krona'],
    ['Finland', 'Helsinki', 'Euro'],
    ['Denmark', 'Copenhagen', 'Danish Krone'],
    ['Netherlands', 'Amsterdam', 'Euro'],
    ['Belgium', 'Brussels', 'Euro'],
    ['Austria', 'Vienna', 'Euro'],
    ['Greece', 'Athens', 'Euro'],
    ['Turkey', 'Ankara', 'Turkish Lira'],
    ['United Arab Emirates (UAE)', 'Abu Dhabi', 'UAE Dirham'],
    ['Saudi Arabia', 'Riyadh', 'Saudi Riyal'],
    ['Qatar', 'Doha', 'Qatari Riyal'],
    ['Israel', 'Jerusalem', 'Israeli New Shekel'],
    ['Iran', 'Tehran', 'Iranian Rial'],
    ['Egypt', 'Cairo', 'Egyptian Pound'],
    ['South Africa', 'Pretoria / Cape Town / Bloemfontein', 'South African Rand'],
    ['Kenya', 'Nairobi', 'Kenyan Shilling'],
    ['Nigeria', 'Abuja', 'Nigerian Naira'],
    ['United States of America', 'Washington, D.C.', 'US Dollar'],
    ['Canada', 'Ottawa', 'Canadian Dollar'],
    ['Mexico', 'Mexico City', 'Mexican Peso'],
    ['Brazil', 'Brasília', 'Brazilian Real'],
    ['Argentina', 'Buenos Aires', 'Argentine Peso'],
    ['Chile', 'Santiago', 'Chilean Peso'],
    ['Peru', 'Lima', 'Peruvian Sol'],
  ];
  const worldCapPool = countries.map((c) => c[1]);
  const worldCurPool = Array.from(new Set(countries.map((c) => c[2])));
  countries.forEach(([country, cap, curr], idx) => {
    qb.add('General Studies', 'World Geography — Countries & Capitals', `What is the capital city of ${country}?`, cap, pickDistractors(worldCapPool, cap, idx + 2), `The capital of ${country} is ${cap} (Currency: ${curr}).`);
    qb.add('General Studies', 'World Geography — Currencies', `What is the official currency of ${country}?`, curr, pickDistractors(worldCurPool, curr, idx + 5), `The official currency of ${country} (Capital: ${cap}) is the ${curr}.`);
  });

  // C4. State Symbols of Tamil Nadu, National Symbols of India & Constitutional Age Limits (50 Qs)
  const symbolsAndPolity: Array<[string, string, string]> = [
    ['State Animal of Tamil Nadu', 'Nilgiri Tahr (வரையாடு)', 'Tamil Nadu State Symbols'],
    ['State Bird of Tamil Nadu', 'Emerald Dove (மரகதப் புறா)', 'Tamil Nadu State Symbols'],
    ['State Flower of Tamil Nadu', 'Gloriosa Lily (செங்காந்தள் மலர்)', 'Tamil Nadu State Symbols'],
    ['State Tree of Tamil Nadu', 'Palmyra Palm (பனை மரம்)', 'Tamil Nadu State Symbols'],
    ['State Fruit of Tamil Nadu', 'Jackfruit (பலாப்பழம்)', 'Tamil Nadu State Symbols'],
    ['State Butterfly of Tamil Nadu', 'Tamil Yeoman (தமிழ் மறவன்)', 'Tamil Nadu State Symbols'],
    ['State Sport of Tamil Nadu', 'Kabaddi (கபடி)', 'Tamil Nadu State Symbols'],
    ['State Dance of Tamil Nadu', 'Bharatanatyam (பரதநாட்டியம்)', 'Tamil Nadu State Symbols'],
    ['State Emblem of Tamil Nadu', 'Srivilliputhur Andal Temple Gopuram', 'Tamil Nadu State Symbols'],
    ['National Animal of India', 'Royal Bengal Tiger (Panthera tigris)', 'National Symbols'],
    ['National Bird of India', 'Indian Peacock (Pavo cristatus)', 'National Symbols'],
    ['National Aquatic Animal of India', 'Ganges River Dolphin', 'National Symbols'],
    ['National Heritage Animal of India', 'Indian Elephant', 'National Symbols'],
    ['National Tree of India', 'Indian Banyan (Ficus benghalensis)', 'National Symbols'],
    ['National Flower of India', 'Lotus (Nelumbo nucifera)', 'National Symbols'],
    ['National River of India', 'River Ganga (declared 2008)', 'National Symbols'],
    ['Minimum age to become President / Vice-President / Governor of India', '35 years', 'Indian Polity — Qualifications'],
    ['Minimum age to become a Member of Rajya Sabha / State Legislative Council', '30 years', 'Indian Polity — Qualifications'],
    ['Minimum age to become a Member of Lok Sabha / State Legislative Assembly (MLA)', '25 years', 'Indian Polity — Qualifications'],
    ['Minimum age to contest Panchayat / Municipality elections', '21 years', 'Indian Polity — Qualifications'],
    ['Minimum voting age in India (61st Amendment, 1989)', '18 years', 'Indian Polity — Qualifications'],
    ['Retirement age of Supreme Court Judges in India', '65 years', 'Indian Polity — Judiciary'],
    ['Retirement age of High Court Judges in India', '62 years', 'Indian Polity — Judiciary'],
    ['Maximum gap permitted between two sessions of Parliament', '6 months', 'Indian Polity — Parliament'],
    ['Quorum required to conduct a sitting of Lok Sabha or Rajya Sabha', 'One-tenth (1/10th) of total membership', 'Indian Polity — Parliament'],
    ['Tenure of a Rajya Sabha Member (Permanent House)', '6 years (1/3rd retire every 2 years)', 'Indian Polity — Parliament'],
    ['Total Lok Sabha constituencies in Tamil Nadu', '39 seats', 'Tamil Nadu Polity'],
    ['Total Rajya Sabha seats allocated to Tamil Nadu', '18 seats', 'Tamil Nadu Polity'],
    ['Total Legislative Assembly (MLA) constituencies in Tamil Nadu', '234 elected seats', 'Tamil Nadu Polity'],
    ['Total number of Districts in Tamil Nadu', '38 Districts', 'Tamil Nadu Administration'],
  ];
  const symPool = Array.from(new Set(symbolsAndPolity.map((s) => s[1])));
  symbolsAndPolity.forEach(([q, ans, topic], idx) => {
    qb.add('General Studies', topic, `What is the ${q}?`, ans, pickDistractors(symPool, ans, idx + 2), `${q}: ${ans}.`);
  });
}
