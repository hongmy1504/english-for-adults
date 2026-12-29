/* =====================================================================
   ENGLISH FUNDAMENTALS — 4-SHEET QUICK REFERENCE HANDBOOK
   Inspired by classic academic quick-reference taxonomy.
   100% original examples, bilingual (VI / EN) explanations & audio cues.
   ===================================================================== */
window.ENGLISH_FUNDAMENTALS_REF = {
  sheets: [
    /* ===================== SHEET 1: GRAMMAR & MISUSED WORDS ===================== */
    {
      id: 'grammar',
      num: 1,
      icon: '🧩',
      color: 'blue',
      titleVi: 'Ngữ pháp Nền tảng & 24 Cặp từ Dễ nhầm',
      titleEn: 'Grammar & 24 Commonly Misused Words',
      subVi: 'Từ loại, danh từ đặc biệt, đại từ, động từ, liên từ & 24 bẫy từ vựng hay dùng sai nhất.',
      subEn: 'Parts of speech, tricky nouns, pronouns, verbals, conjunctions & 24 high-frequency word traps.',
      sections: [
        {
          id: 'pos',
          titleVi: '8 Từ loại & Viết tắt từ điển',
          titleEn: '8 Parts of Speech & Common Abbreviations',
          summaryVi: 'Một từ có thể đóng nhiều vai trò khác nhau tùy vị trí trong câu.',
          summaryEn: 'A word’s part of speech depends on the job it performs inside a sentence.',
          rows: [
            { label: 'n.', en: 'Noun — names a person, place, thing, or idea', vi: 'Danh từ: chỉ người, nơi chốn, sự vật, khái niệm', detailEn: 'Ex: courage, office, Kyoto, notebook', detailVi: 'VD: courage, office, Kyoto, notebook', speak: 'courage, office, notebook' },
            { label: 'pron.', en: 'Pronoun — replaces a noun to avoid repetition', vi: 'Đại từ: thay thế danh từ để tránh lặp', detailEn: 'Ex: she, they, mine, anyone, who', detailVi: 'VD: she, they, mine, anyone, who' },
            { label: 'adj.', en: 'Adjective — modifies a noun or pronoun', vi: 'Tính từ: bổ nghĩa cho danh từ / đại từ', detailEn: 'Ex: reliable, crisp, wooden, eager', detailVi: 'VD: reliable, crisp, wooden, eager' },
            { label: 'v.', en: 'Verb — expresses action or state of being', vi: 'Động từ: diễn tả hành động hoặc trạng thái', detailEn: 'Ex: negotiate, seem, analyze, deliver', detailVi: 'VD: negotiate, seem, analyze, deliver' },
            { label: 'adv.', en: 'Adverb — modifies a verb, adjective, or adverb', vi: 'Trạng từ: bổ nghĩa cho động từ, tính từ, trạng từ khác', detailEn: 'Ex: calmly, remarkably, soon, often', detailVi: 'VD: calmly, remarkably, soon, often' },
            { label: 'prep.', en: 'Preposition — links nouns to time, place, or direction', vi: 'Giới từ: nối danh từ để chỉ thời gian, vị trí, hướng', detailEn: 'Ex: across, beneath, during, despite, within', detailVi: 'VD: across, beneath, during, despite, within' },
            { label: 'conj.', en: 'Conjunction — connects words, phrases, or clauses', vi: 'Liên từ: nối từ, cụm từ hoặc mệnh đề', detailEn: 'Ex: and, yet, although, because, neither…nor', detailVi: 'VD: and, yet, although, because, neither…nor' },
            { label: 'interj.', en: 'Interjection — expresses sudden feeling', vi: 'Thán từ: bộc lộ cảm xúc đột ngột', detailEn: 'Ex: Oh! Honestly! Wait — seriously?', detailVi: 'VD: Oh! Honestly! Wait — seriously?' }
          ],
          pairs: [
            { tag: 'Chameleon: "light"', wrong: 'Check every word in isolation', right: 'The morning light (n.) seemed bright, so we chose a light (adj.) coat, decided to light (v.) the terrace candles, and traveled light (adv.) to the coast.', noteVi: 'Cùng một chữ "light" nhưng lần lượt là: Danh từ, Tính từ, Động từ và Trạng từ!', noteEn: 'One word — "light" — works as a noun, adjective, verb, and adverb depending on context.', speak: 'The morning light seemed bright, so we chose a light coat, decided to light the terrace candles, and traveled light to the coast.' }
          ]
        },
        {
          id: 'nouns-special',
          titleVi: 'Danh từ: Phân loại, Số nhiều Latin/Hy Lạp & Sở hữu',
          titleEn: 'Nouns: Types, Irregular Plurals & Possessives',
          summaryVi: 'Các quy tắc danh từ dễ mất điểm nhất trong bài thi học thuật và email công sở.',
          summaryEn: 'Noun distinctions, hyphenated compounds, classical plurals, and apostrophe rules.',
          rows: [
            { label: 'Proper / Common', en: 'Pacific Ocean vs. ocean · Tokyo vs. city', vi: 'Danh từ riêng (luôn viết hoa) vs. danh từ chung', detailEn: 'Capitalize specific names, not general categories.', detailVi: 'Viết hoa tên riêng cụ thể, không viết hoa tên chung.' },
            { label: 'Abstract / Concrete', en: 'trust, fairness, patience vs. receipt, violin, coffee', vi: 'Trừu tượng (khái niệm/cảm xúc) vs. cụ thể (chạm/thấy được)', detailEn: 'Abstract nouns name ideas or feelings; concrete nouns hit the senses.', detailVi: 'Trừu tượng không cầm nắm được; cụ thể cảm nhận qua giác quan.' },
            { label: 'Count / Noncount', en: 'two invoices (pl.) vs. useful advice / equipment (sing.)', vi: 'Đếm được vs. không đếm được (luôn chia động từ số ít)', detailEn: 'Noncount (information, luggage, weather, feedback) never takes -s or a/an.', detailVi: 'Không thêm -s hay a/an vào information, luggage, advice, equipment.' },
            { label: 'Collective', en: 'The committee meets at 9. / The committee disagree on fees.', vi: 'Danh từ tập thể: số ít khi cả nhóm đồng nhất, số nhiều khi nhấn từng cá nhân', detailEn: 'Use singular when acting as one unit; plural (common in BrE) when individuals act separately.', detailVi: 'Hành động chung → động từ ít; chia rẽ/từng người riêng → động từ nhiều.', speak: 'The committee meets at nine. The committee disagree on the fees.' },
            { label: 'Hyphenated Plurals', en: 'mother-in-law → mothers-in-law · runner-up → runners-up · passer-by → passers-by', vi: 'Danh từ ghép gạch nối: thêm -s vào danh từ chính', detailEn: 'Pluralize the core noun, not the trailing modifier.', detailVi: 'Không thêm -s vào cuối cụm (không viết mother-in-laws).', speak: 'mothers-in-law, runners-up, passers-by' },
            { label: 'Latin / Greek', en: 'criterion → criteria · phenomenon → phenomena · analysis → analyses · crisis → crises · curriculum → curricula', vi: 'Số nhiều gốc Hy Lạp / Latin thường gặp trong học thuật & kinh doanh', detailEn: 'Also: thesis → theses, hypothesis → hypotheses, datum → data, radius → radii.', detailVi: 'Thêm: thesis → theses, hypothesis → hypotheses, index → indices.', speak: 'criterion, criteria; phenomenon, phenomena; analysis, analyses; crisis, crises; curriculum, curricula' },
            { label: 'Possessive', en: "an architect's sketch · two architects' sketches · the children's room · Charles's / Charles' desk", vi: 'Sở hữu cách: số ít thêm \'s; số nhiều tận cùng -s chỉ thêm \'', detailEn: "Singular names ending in -s accept 's or ' (pick one style and stay consistent).", detailVi: 'Tên riêng tận cùng -s dùng \'s hoặc \' đều được, miễn nhất quán cả bài.', speak: "an architect's sketch, two architects' sketches, the children's room" }
          ]
        },
        {
          id: 'pronouns',
          titleVi: 'Đại từ: Sở hữu vs. Rút gọn, Phản thân, Tương hỗ & Bất định',
          titleEn: 'Pronouns: Contractions, Reflexive, Reciprocal & Indefinite',
          summaryVi: 'Tránh nhầm it’s/its, phân biệt who/whom và chia đúng động từ với everyone/each.',
          summaryEn: 'Clear rules for tricky pronouns, the he/him test, and singular indefinites.',
          rows: [
            { label: 'Poss. vs. Contr.', en: "its vs. it's · your vs. you're · their vs. they're · whose vs. who's", vi: 'Tính từ sở hữu (không dấu nháy) vs. dạng rút gọn (có dấu nháy)', detailEn: "Expand the apostrophe to check: if 'it is' fits, write it's.", detailVi: "Đọc tách ra để thử: nếu 'it is' hợp nghĩa thì mới dùng it's.", speak: "The company updated its logo because it's expanding." },
            { label: 'Reflexive', en: 'myself, yourself, himself, herself, itself, ourselves, yourselves, themselves', vi: 'Đại từ phản thân: chủ ngữ và tân ngữ là cùng một đối tượng', detailEn: 'Required for meaning: "Maya blamed herself for the missed call."', detailVi: 'Bỏ ra là mất/sai nghĩa: "Maya blamed herself for the missed call."' },
            { label: 'Intensive', en: 'The director herself approved the refund.', vi: 'Đại từ nhấn mạnh: giống phản thân nhưng bỏ đi câu vẫn đúng nghĩa', detailEn: 'Adds emphasis: "The director approved the refund." still works.', detailVi: 'Chỉ để nhấn mạnh "chính bà ấy"; bỏ đi câu vẫn đầy đủ nghĩa.', speak: 'The director herself approved the refund.' },
            { label: 'Reciprocal', en: 'each other (2 people) · one another (3+ people)', vi: 'Đại từ tương hỗ: hành động qua lại giữa hai bên hoặc nhiều người', detailEn: 'Possessive: "They double-checked each other’s notes."', detailVi: "Sở hữu: \"They double-checked each other's notes.\"", speak: 'The two cofounders trust each other, and the team supports one another.' },
            { label: 'Who / Whom', en: 'Who led the call? (He did) · To whom did you send it? (to him)', vi: 'Mẹo he / him: thay bằng he/she → who; thay bằng him/her → whom', detailEn: 'Who = subject; whom = object of a verb or preposition.', detailVi: 'Who làm chủ ngữ; whom làm tân ngữ của động từ hoặc giới từ.', speak: 'To whom should I forward the signed agreement?' },
            { label: 'Indefinite', en: 'each, every, everyone, everybody, anyone, nobody, neither, someone → singular verb', vi: 'Đại từ bất định: luôn đi với động từ số ít', detailEn: 'Ex: "Everyone in the two offices has received a badge."', detailVi: 'VD: "Everyone in the two offices has received a badge."' }
          ]
        },
        {
          id: 'verbs-verbals',
          titleVi: 'Động từ, Thể, Thức & Dạng Verbals',
          titleEn: 'Verbs, Voice, Mood & Verbals',
          summaryVi: 'Phân biệt nhanh Action/Linking, Active/Passive, 3 thức (Mood) và 3 dạng Verbal.',
          summaryEn: 'Action vs. linking verbs, voice, mood, and verb forms acting as nouns or adjectives.',
          rows: [
            { label: 'Action vs. Linking', en: 'Action: "She drafted the memo." · Linking: "She seems calm."', vi: 'Động từ hành động vs. động từ nối (seem, appear, remain, feel, become, sound, taste)', detailEn: 'Linking verbs take adjectives (smells fresh), not adverbs (smells freshly).', detailVi: 'Sau động từ nối là tính từ (sounds great), không phải trạng từ.' },
            { label: 'Voice', en: 'Active: "Our engineers patched the bug." · Passive: "The bug was patched by our engineers."', vi: 'Chủ động (rõ người làm, mạnh mẽ) vs. bị động (nhấn kết quả/quy trình)', detailEn: 'Prefer active in business emails; use passive when the doer is unknown or irrelevant.', detailVi: 'Ưu tiên chủ động trong email; dùng bị động khi không rõ/không cần nêu người làm.' },
            { label: 'Mood', en: 'Indicative (fact/Q) · Imperative (request/order) · Subjunctive (wish/formal demand)', vi: '3 thức: Trần thuật · Mệnh lệnh · Giả định (I wish I were… / recommend that he be…)', detailEn: 'Subjunctive: "Legal asked that the clause be revised immediately."', detailVi: 'Giả định trang trọng: sau suggest/demand/vital + S + V nguyên mẫu.', speak: 'Legal asked that the clause be revised immediately.' },
            { label: 'Infinitive', en: 'to + V → noun, adj., or adv.: "To pause now is wise." / "a plan to grow"', vi: 'Động từ nguyên mẫu có to: làm chủ ngữ, tân ngữ hoặc bổ nghĩa danh từ', detailEn: 'Also shows purpose: "We met early to finalize pricing."' },
            { label: 'Gerund', en: 'V-ing acting as a noun: "Listening closely prevents costly errors."', vi: 'Danh động từ (V-ing): đứng ở mọi vị trí của danh từ', detailEn: 'Always follows prepositions: "Thanks for replying promptly."' },
            { label: 'Participle', en: 'V-ing / V3 acting as an adjective: "a glowing review" / "a revised draft"', vi: 'Phân từ: V-ing mang nghĩa chủ động/gây ra; V3 mang nghĩa bị động/hoàn tất', detailEn: 'Present participle (-ing) vs. past participle (-ed/-en).' }
          ]
        },
        {
          id: 'adverbs-conj',
          titleVi: 'Trạng từ liên kết, Giới từ & 3 Nhóm Liên từ',
          titleEn: 'Conjunctive Adverbs, Prepositions & Conjunctions',
          summaryVi: 'Nắm chắc cách dùng dấu chấm phẩy với conjunctive adverbs và cặp liên từ tương quan.',
          summaryEn: 'Clean punctuation with conjunctive adverbs, FANBOYS, and correlative pairs.',
          badges: [
            { groupVi: 'FANBOYS (Liên từ kết hợp)', groupEn: 'Coordinating (FANBOYS)', items: ['for', 'and', 'nor', 'but', 'or', 'yet', 'so'] },
            { groupVi: 'Liên từ phụ thuộc (tạo mệnh đề phụ)', groupEn: 'Subordinating Conjunctions', items: ['after', 'although', 'as', 'because', 'before', 'if', 'since', 'though', 'unless', 'until', 'when', 'whenever', 'whereas', 'whether', 'while'] },
            { groupVi: 'Trạng từ liên kết (; word,)', groupEn: 'Conjunctive Adverbs (; word,)', items: ['consequently', 'furthermore', 'however', 'indeed', 'instead', 'likewise', 'meanwhile', 'nevertheless', 'nonetheless', 'otherwise', 'similarly', 'therefore', 'thus'] },
            { groupVi: 'Liên từ tương quan (cấu trúc song song)', groupEn: 'Correlative Pairs (Parallel)', items: ['both … and', 'either … or', 'neither … nor', 'not only … but also', 'whether … or', 'such … that'] }
          ]
        },
        {
          id: 'misused-24',
          titleVi: '24 Cặp từ / Cụm từ Hay dùng sai nhất',
          titleEn: '24 Commonly Misused Words',
          summaryVi: 'Tổng hợp đủ 24 bẫy kinh điển — bấm loa nghe câu chuẩn để nhớ bằng tai.',
          summaryEn: 'All 24 classic usage traps with crisp original examples and audio.',
          pairs: [
            { tag: '#1 · a lot', wrong: 'She reads alot of journals.', right: 'She reads a lot of journals.', noteVi: 'Luôn tách thành 2 từ (không có "alot").', noteEn: 'Always two separate words — never "alot".', speak: 'She reads a lot of journals.' },
            { tag: '#2 · all right', wrong: 'The prototype works alright.', right: 'The prototype works all right.', noteVi: 'Văn chuẩn luôn viết 2 từ "all right" (alright là khẩu ngữ).', noteEn: 'Use two words in formal writing ("alright" is informal).', speak: 'The prototype works all right.' },
            { tag: '#3 · regardless', wrong: 'We launched irregardless of the rain.', right: 'We launched regardless of the rain.', noteVi: 'Không dùng "irregardless" (bị coi là lỗi chuẩn).', noteEn: '"Irregardless" is nonstandard; always use "regardless".', speak: 'We launched regardless of the rain.' },
            { tag: '#4 · supposed to', wrong: 'You were suppose to confirm by noon.', right: 'You were supposed to confirm by noon.', noteVi: 'Luôn có đuôi -ed trong "supposed to".', noteEn: 'Include the -ed: "supposed to", not "suppose to".', speak: 'You were supposed to confirm by noon.' },
            { tag: '#5 · could have', wrong: 'We could of / would of caught the earlier flight.', right: "We could have (could've) caught the earlier flight.", noteVi: 'Không bao giờ viết "could of / would of / should of".', noteEn: 'Never write "of" after could/would/should; use "have" or "\'ve".', speak: 'We could have caught the earlier flight.' },
            { tag: '#6 · a / an', wrong: 'He earned a MBA after working as an university tutor.', right: 'He earned an MBA after working as a university tutor.', noteVi: 'Chọn a/an theo ÂM ĐẦU khi đọc, không theo chữ cái viết (MBA đọc /ˌem…/, university đọc /ˌjuː…/).', noteEn: 'Choose by vowel SOUND, not vowel letter: an MBA (/em/), a university (/juː/).', speak: 'He earned an MBA after working as a university tutor.' },
            { tag: '#7 · accept / except', wrong: 'I except your invitation; everyone accept Ken joined.', right: 'I accept your invitation; everyone except Ken joined.', noteVi: 'accept = đồng ý/nhận; except = ngoại trừ.', noteEn: 'Accept = agree to receive; except = excluding.', speak: 'I accept your invitation, and everyone except Ken joined.' },
            { tag: '#8 · affect / effect', wrong: 'The tariff effected sales and had a sharp affect on margins.', right: 'The tariff affected sales and had a sharp effect on margins.', noteVi: 'affect (v.) = tác động; effect (n.) = kết quả/hiệu ứng.', noteEn: 'Affect (v.) = to influence; effect (n.) = the result.', speak: 'The tariff affected sales and had a sharp effect on margins.' },
            { tag: '#9 · between / among', wrong: 'Share the files between the five departments.', right: 'Share the files between the two leads, and among all five departments.', noteVi: 'between cho 2 đối tượng (hoặc mối quan hệ từng đôi rõ ràng); among cho 3 trở lên.', noteEn: 'Between = two distinct items; among = three or more as a group.', speak: 'Share the files between the two leads and among all five departments.' },
            { tag: '#10 · eager / anxious', wrong: 'I am anxious to start my dream vacation!', right: 'I am eager to start my vacation, yet anxious about the flight delay.', noteVi: 'eager = háo hức mong chờ; anxious = lo âu, bất an.', noteEn: 'Eager = excited and happy for; anxious = worried or uneasy.', speak: 'I am eager to start my vacation, yet anxious about the flight delay.' },
            { tag: '#11 · everyday / every day', wrong: 'I wear everyday boots and commute everyday.', right: 'These are my everyday boots; I wear them every day.', noteVi: 'everyday (1 từ, tính từ) = hàng ngày; every day (2 từ) = mỗi ngày (chèn được "single").', noteEn: 'Everyday = adjective (ordinary); every day = each single day.', speak: 'These are my everyday boots; I wear them every day.' },
            { tag: '#12 · further / farther', wrong: 'Let us discuss this farther next week.', right: 'The station is farther north; let us explore the idea further tomorrow.', noteVi: 'farther = xa hơn (đo được khoảng cách); further = sâu hơn, thêm nữa (trừu tượng).', noteEn: 'Farther = physical distance; further = figurative degree or additional.', speak: 'The station is farther north; let us explore the idea further tomorrow.' },
            { tag: '#13 · good / well', wrong: 'The presentation went really good.', right: 'The presentation went really well, and the slides looked good.', noteVi: 'good (adj.) bổ nghĩa danh từ/linking verb; well (adv.) bổ nghĩa động từ (well còn nghĩa "khỏe").', noteEn: 'Good modifies nouns/linking verbs; well modifies action verbs (or means healthy).', speak: 'The presentation went really well, and the slides looked good.' },
            { tag: '#14 · irritate / aggravate', wrong: 'His constant humming aggravated me.', right: 'His constant humming irritated me and aggravated my headache.', noteVi: 'irritate = làm bực mình (người); aggravate = làm tình trạng tệ thêm (vấn đề/vết thương).', noteEn: 'Irritate = annoy someone; aggravate = make a bad problem worse.', speak: 'His constant humming irritated me and aggravated my headache.' },
            { tag: '#15 · lie / lay / lain / laid', wrong: 'I am going to lay down; I laid in bed all Sunday.', right: 'I will lie down now. Yesterday I lay down, and I have lain still. Please lay the keys there (yesterday: laid).', noteVi: 'lie – lay – lain (tự nằm, không tân ngữ) vs. lay – laid – laid (đặt/để vật gì đó, có tân ngữ).', noteEn: 'Lie/lay/lain = recline (no object). Lay/laid/laid = place something down (needs object).', speak: 'I will lie down now. Please lay the keys on the tray.' },
            { tag: '#16 · less / fewer', wrong: 'There are less errors and fewer traffic today.', right: 'There are fewer errors and less traffic today.', noteVi: 'fewer + danh từ đếm được số nhiều; less + danh từ không đếm được.', noteEn: 'Fewer = countable plurals; less = uncountable amounts.', speak: 'There are fewer errors and less traffic today.' },
            { tag: '#17 · me / I', wrong: 'The client thanked Priya and I. / Him and me built it.', right: 'The client thanked Priya and me. / He and I built it.', noteVi: 'Mẹo bỏ người kia ra: "thanked me" (không phải "thanked I"); "I built it" (không phải "me built it").', noteEn: 'Drop the other person to hear the right pronoun: "thanked me", "I built it".', speak: 'The client thanked Priya and me. He and I built it.' },
            { tag: '#18 · saw / seen', wrong: 'I seen the updated schedule already.', right: 'I saw it yesterday, and I have seen the final version today.', noteVi: 'saw = quá khứ đơn (đứng 1 mình); seen = quá khứ phân từ (luôn cần have/has/had hoặc bị động).', noteEn: 'Saw stands alone (past simple); seen requires have/has/had (or passive).', speak: 'I saw it yesterday, and I have seen the final version today.' },
            { tag: "#19 · there / their / they're", wrong: 'There leaving they’re bags over their.', right: "They're leaving their bags over there.", noteVi: "there = ở đó/có; their = của họ; they're = they are.", noteEn: "There = place; their = possessive; they're = they are.", speak: "They're leaving their bags over there." },
            { tag: '#20 · then / than', wrong: 'This route is faster then the ferry.', right: 'This route is faster than the ferry; then we can grab lunch.', noteVi: 'than = so sánh hơn; then = sau đó / khi đó.', noteEn: 'Than compares; then indicates sequence or time.', speak: 'This route is faster than the ferry; then we can grab lunch.' },
            { tag: '#21 · to / too / two', wrong: 'We walked too the pier with to friends, and they came to.', right: 'We walked to the pier with two friends, and they came too.', noteVi: 'to = tới/để; too = cũng/quá mức; two = số 2.', noteEn: 'To = direction/infinitive; too = also/excessively; two = the number 2.', speak: 'We walked to the pier with two friends, and they came too.' },
            { tag: '#22 · who / that / which', wrong: 'The analyst which wrote the forecast saved the launch.', right: 'The analyst who wrote the forecast saved the launch. The tool that we tested worked; the pilot, which took six days, succeeded.', noteVi: 'who = người; that = vật/việc xác định (không phẩy); which = bổ sung thông tin (có phẩy).', noteEn: 'Who = people; that = essential clause; which = nonessential info between commas.', speak: 'The analyst who wrote the forecast saved the launch.' },
            { tag: "#23 · who's / whose", wrong: "Whose leading Monday's workshop?", right: "Who's leading Monday's workshop, and whose laptop is on the desk?", noteVi: "who's = who is / who has; whose = của ai.", noteEn: "Who's = who is/has; whose = belonging to whom.", speak: "Who's leading Monday's workshop, and whose laptop is on the desk?" },
            { tag: '#24 · complement / compliment', wrong: 'The sauce is a nice compliment to grilled fish.', right: 'The sauce is a nice complement to grilled fish; the chef smiled at our compliment.', noteVi: 'complement (chữ e, complete) = bổ sung hài hòa; compliment (chữ i, praise) = lời khen ngợi.', noteEn: 'Complement (e) completes/matches; compliment (i) praises someone.', speak: 'The sauce is a nice complement to grilled fish, and the chef smiled at our compliment.' }
          ]
        }
      ]
    },

    /* ===================== SHEET 2: SENTENCES, ERRORS & PUNCTUATION ===================== */
    {
      id: 'sentences',
      num: 2,
      icon: '📐',
      color: 'purple',
      titleVi: 'Cấu trúc Câu, Sửa lỗi & Dấu câu',
      titleEn: 'Sentence Construction, Errors & Punctuation',
      subVi: 'Thành phần câu, 8 loại cụm từ, sửa Run-on/Fragment/Modifier/Parallelism/S–V Agreement & 12 dấu câu.',
      subEn: 'Clauses, 8 phrase types, sentence error fixes, S–V agreement traps & 12 punctuation marks.',
      sections: [
        {
          id: 'components',
          titleVi: 'Thành phần câu: Chủ ngữ, Tân ngữ & Bổ ngữ',
          titleEn: 'Sentence Components: Subjects, Objects & Complements',
          summaryVi: 'Hiểu đúng 5 viên gạch cốt lõi giúp bạn viết câu dài vẫn chuẩn xác.',
          summaryEn: 'Recognize how subjects, objects, and complements lock together.',
          rows: [
            { label: 'Simple / Complete', en: 'Simple: "The analyst revised it." · Complete: "The senior analyst in Berlin carefully revised the forecast."', vi: 'Chủ/vị ngữ đơn (chỉ lõi) vs. đầy đủ (gồm cả bổ nghĩa)', detailEn: 'Knowing the simple subject prevents subject–verb agreement errors.' },
            { label: 'Direct Object', en: 'She emailed [the agenda]. (emailed what?)', vi: 'Tân ngữ trực tiếp: nhận tác động trực tiếp từ động từ', detailEn: 'Ask "what?" or "whom?" right after an action verb.' },
            { label: 'Indirect Object', en: 'She emailed [Marcus] the agenda. (= to Marcus)', vi: 'Tân ngữ gián tiếp: người/vật hưởng lợi hoặc nhận tân ngữ trực tiếp', detailEn: 'Sits between verb and direct object (or moves after to/for).' },
            { label: 'Subject Complement', en: 'He became [team lead]. / The broth tastes [rich].', vi: 'Bổ ngữ chủ ngữ: đứng sau linking verb, gọi tên hoặc miêu tả chủ ngữ', detailEn: 'Renames or describes the subject (predicate noun / adjective).' },
            { label: 'Object Complement', en: 'The board named her [chairperson]. / Rain keeps the garden [green].', vi: 'Bổ ngữ tân ngữ: đứng ngay sau và làm rõ cho tân ngữ trực tiếp', detailEn: 'Follows a direct object to rename or describe its new state.', speak: 'The board named her chairperson.' }
          ]
        },
        {
          id: 'clauses-phrases',
          titleVi: 'Mệnh đề & 8 Loại Cụm từ (có Absolute Phrase)',
          titleEn: 'Clauses & 8 Essential Phrase Types',
          summaryVi: 'Mệnh đề có đủ S + V; cụm từ không có động từ chính nhưng làm tăng độ súc tích C1–C2.',
          summaryEn: 'Clauses hold a subject + verb; phrases pack detail without adding extra verbs.',
          rows: [
            { label: 'Nominal Clause', en: '[What you prioritize today] shapes next quarter.', vi: 'Mệnh đề danh từ: làm chủ ngữ, tân ngữ hoặc bổ ngữ', detailEn: 'Introduced by that, what, whether, whoever, how, why.' },
            { label: 'Adverbial Clause', en: '[Before the call begins], test your microphone.', vi: 'Mệnh đề trạng ngữ: chỉ thời gian, lý do, điều kiện, nhượng bộ', detailEn: 'Put a comma after it when it opens the sentence.' },
            { label: 'Restrictive vs. Non', en: 'No comma (essential): "The laptop that died was old." · Commas (extra): "My old laptop, which died yesterday, is recycled."', vi: 'Xác định (không phẩy, dùng that) vs. không xác định (có phẩy, không dùng that)', detailEn: 'Never use "that" in a nonrestrictive (comma-wrapped) clause.' },
            { label: 'Noun / Verb / Prep', en: 'Noun: "a crisp summary" · Verb: "should have checked" · Prep: "under the desk"', vi: 'Cụm danh từ, cụm động từ và cụm giới từ', detailEn: 'Prepositional phrases can act like adjectives or adverbs.' },
            { label: 'Infinitive / Gerund', en: 'Inf.: "To win trust takes patience." · Gerund: "Reviewing numbers early prevents surprises."', vi: 'Cụm nguyên mẫu (to V) và cụm danh động từ (V-ing)', detailEn: 'Both can stand as noun slots (subject, object).' },
            { label: 'Participial Phrase', en: 'Exhausted from the flight, Omar skipped the reception.', vi: 'Cụm phân từ: đóng vai trò tính từ, nhớ đặt sát danh từ nó bổ nghĩa', detailEn: 'Watch out for dangling modifiers when using these openers!' },
            { label: 'Absolute Phrase', en: 'The slides finally approved, the team stepped onto the stage.', vi: 'Cụm tuyệt đối (N + Participle): bổ nghĩa cho CẢ câu, tạo nhịp văn C2 cực sang', detailEn: 'Adds cinematic background context without a subordinating word.', speak: 'The slides finally approved, the team stepped onto the stage.' },
            { label: 'Appositive Phrase', en: 'Lisbon, a sunlit coastal capital, draws remote founders.', vi: 'Ngữ đồng vị: gọi tên lại hoặc giải thích ngay bên cạnh danh từ', detailEn: 'Wrap nonessential appositives in a pair of commas.' }
          ]
        },
        {
          id: 'structures-purposes',
          titleVi: '4 Cấu trúc Câu & 4 Mục đích Câu',
          titleEn: '4 Sentence Structures & 4 Purposes',
          summaryVi: 'Trộn linh hoạt 4 cấu trúc câu giúp bài viết có nhịp điệu tự nhiên như người bản xứ.',
          summaryEn: 'Blend all four structures to replace flat, repetitive writing with natural rhythm.',
          rows: [
            { label: 'Simple', en: 'The train departed early.', vi: 'Câu đơn: 1 mệnh đề độc lập (rất mạnh để nhấn câu chốt)', detailEn: '1 independent clause.' },
            { label: 'Compound', en: 'The train departed early, yet we still reached the port on time.', vi: 'Câu ghép: 2+ mệnh đề độc lập nối bằng , FANBOYS hoặc ;', detailEn: '2+ independent clauses, zero dependent clauses.' },
            { label: 'Complex', en: 'Although the train departed early, we reached the port on time.', vi: 'Câu phức: 1 mệnh đề độc lập + 1+ mệnh đề phụ thuộc', detailEn: '1 independent + ≥1 dependent clause.' },
            { label: 'Compound-Complex', en: 'Although the train departed early, we reached the port, and our host met us outside.', vi: 'Câu ghép–phức: ≥2 mệnh đề độc lập + ≥1 mệnh đề phụ thuộc', detailEn: 'Great for nuanced explanations — keep it readable!' },
            { label: '4 Purposes', en: 'Declarative (.) · Interrogative (?) · Exclamatory (!) · Imperative (. or !)', vi: 'Trần thuật · Nghi vấn · Cảm thán · Mệnh lệnh / Yêu cầu', detailEn: 'Varying purpose (e.g., opening with a question) keeps readers engaged.' }
          ]
        },
        {
          id: 'sentence-problems',
          titleVi: '5 Lỗi Câu Lớn & Cách sửa dứt điểm',
          titleEn: '5 Major Sentence Problems & Fixes',
          summaryVi: 'Run-on, Fragment, Misplaced Modifier, Parallel Structure & Subject–Verb Agreement.',
          summaryEn: 'Spot and repair the exact structural errors editors flag first.',
          pairs: [
            { tag: 'Run-on / Comma Splice', wrong: 'The café closed early, we walked to the bakery.', right: 'The café closed early, so we walked to the bakery.  /  The café closed early; we walked to the bakery.  /  Because the café closed early, we walked to the bakery.', noteVi: 'Không nối 2 câu độc lập chỉ bằng dấu phẩy! Sửa bằng: dấu chấm, chấm phẩy, ", FANBOYS", hoặc liên từ phụ thuộc.', noteEn: 'Fix comma splices with a period, semicolon, comma + FANBOYS, or a subordinating conjunction.', speak: 'Because the cafe closed early, we walked to the bakery.' },
            { tag: 'Sentence Fragment', wrong: 'Because the shipment arrived after midnight. / Racing down the empty corridor.', right: 'The crew stayed late because the shipment arrived after midnight. / Racing down the empty corridor, Noah caught the elevator.', noteVi: 'Mệnh đề phụ hoặc cụm phân từ đứng lẻ tẻ chưa phải câu hoàn chỉnh — hãy gắn vào mệnh đề chính.', noteEn: 'Attach stray dependent clauses or participial phrases to a complete main clause.', speak: 'Racing down the empty corridor, Noah caught the elevator.' },
            { tag: 'Misplaced / Dangling Modifier', wrong: 'Walking through the lobby, the marble stairs looked impressive. / My brother adopted a kitten with a gentle voice.', right: 'Walking through the lobby, I thought the marble stairs looked impressive. / With a gentle voice, my brother comforted the kitten he adopted.', noteVi: 'Cụm bổ nghĩa phải đứng NGAY SÁT thứ nó mô tả (cầu thang không biết đi bộ; mèo con không có giọng nói dịu dàng!).', noteEn: 'Place modifying phrases directly beside the noun actually doing the action.', speak: 'Walking through the lobby, I thought the marble stairs looked impressive.' },
            { tag: 'Parallel Structure', wrong: 'The workshop teaches planning, how to negotiate, and follow-up calls.', right: 'The workshop teaches planning, negotiating, and following up. (OR: to plan, to negotiate, and to follow up.)', noteVi: 'Các vế liệt kê, so sánh hoặc nối bằng not only…but also phải CÙNG dạng từ / cấu trúc ngữ pháp.', noteEn: 'Keep listed words, phrases, clauses, and voices in the exact same grammatical form.', speak: 'The workshop teaches planning, negotiating, and following up.' },
            { tag: 'S–V Agreement · Neither/Nor', wrong: 'Neither the manager nor the interns knows the password.', right: 'Neither the manager nor the interns know the password. (Verb agrees with closest subject: interns.)', noteVi: 'Với either…or / neither…nor, chia động từ theo chủ ngữ GẦN ĐỘNG TỪ nhất.', noteEn: 'With either…or / neither…nor, match the verb to the nearest subject.', speak: 'Neither the manager nor the interns know the password.' },
            { tag: 'S–V Agreement · Distractors', wrong: 'The box of fragile glasses, along with two lamps, are missing. / Each of the drafts need edits.', right: 'The box of fragile glasses, along with two lamps, is missing. / Each of the drafts needs edits.', noteVi: 'Bỏ qua cụm xen giữa (of…, along with…, as well as…). Each / Every / Either luôn chia SỐ ÍT.', noteEn: 'Ignore intervening phrases ("along with…"); each, every, and either always take singular verbs.', speak: 'The box of fragile glasses, along with two lamps, is missing.' },
            { tag: 'S–V Agreement · There & Plurals', wrong: "There's three invoices left. / Where is my scissors?", right: 'There are three invoices left. / Where are my scissors?', noteVi: 'Trong câu "There is/are", động từ phải khớp danh từ phía sau. Scissors, trousers, glasses luôn số nhiều.', noteEn: 'Match "there is/are" to the noun after it; scissors, pants, and glasses take plural verbs.', speak: 'There are three invoices left.' }
          ]
        },
        {
          id: 'punctuation-12',
          titleVi: '12 Quy tắc Dấu câu Chuẩn Quốc tế',
          titleEn: '12 Essential Punctuation Rules',
          summaryVi: 'Đặc biệt chú ý Oxford Comma, 3 loại dấu gạch (- / – / —), ngoặc kép Mỹ–Anh và dấu ba chấm.',
          summaryEn: 'Oxford comma, the three dashes, ellipses, brackets, and US vs. UK quote placement.',
          rows: [
            { label: 'Comma & Oxford', en: 'We invited our mentor, a designer, and a chef. (vs. ambiguous without Oxford comma)', vi: 'Dấu phẩy Oxford (trước "and" cuối danh sách) giúp loại bỏ hiểu nhầm khi có cụm đồng vị', detailEn: 'Also place a comma after introductory clauses/phrases and before FANBOYS joining two full sentences.' },
            { label: 'OSASCOMP Order', en: 'a lovely (O) compact (S) antique (A) round (S) oak (M) Japanese (O) tea (P) box', vi: 'Trật tự tính từ trước danh từ: Opinion → Size → Age → Shape → Color → Origin → Material → Purpose', detailEn: 'No commas between cumulative adjectives expressing one combined idea.' },
            { label: 'Colon (:)', en: 'We need three things: clarity, time, and a backup plan. · 8:45 a.m. · Dear Ms. Park:', vi: 'Dùng sau mệnh đề ĐỦ Ý để mở danh sách, lời giải thích, giờ giấc hoặc lời chào trang trọng', detailEn: 'Never drop a colon right after a verb like "are:" or "include:".' },
            { label: 'Semicolon (;)', en: 'The data is solid; however, the rollout feels rushed.', vi: 'Nối 2 mệnh đề độc lập gần ý (không cần and), hoặc tách danh sách có sẵn dấu phẩy bên trong', detailEn: 'Great for smoothing choppy short sentences into balanced prose.' },
            { label: 'Hyphen (-)', en: 'a well-known brand · a ten-day sprint · twenty-five', vi: 'Nối từ ghép tính từ ĐỨNG TRƯỚC danh từ (sau danh từ thì bỏ: "The brand is well known.")', detailEn: 'Also joins written compound numbers (twenty-one to ninety-nine).' },
            { label: 'En-Dash (–)', en: 'pages 14–28 · the Tokyo–Osaka line · 2024–2026', vi: 'Thay cho "to / đến" trong khoảng số, thời gian, tuyến đường hoặc quan hệ hai chiều', detailEn: 'Notice it is slightly wider than a hyphen (-).' },
            { label: 'Em-Dash (—)', en: 'Three departments—sales, legal, and ops—backed the shift.', vi: 'Tạo điểm nhấn đột ngột, ngắt nhịp ấn tượng hoặc kẹp cụm giải thích mạnh hơn dấu ngoặc đơn', detailEn: 'Also marks an interrupted line in dialogue.' },
            { label: 'Slash (/)', en: 'pros/cons · hybrid/remote · and/or · w/ (notes only)', vi: 'Chỉ lựa chọn tương đương, cặp đối lập hoặc viết tắt trong ghi chú nhanh', detailEn: 'Avoid overusing slashes in formal essays; write "or" instead.' },
            { label: 'Quotes (" ")', en: 'US: She asked, "Ready?" / "Pause now." · Outer title: *italic*; inner piece: "quotes".', vi: 'Mỹ: dấu chấm/phẩy luôn nằm TRONG ngoặc kép. Anh: đặt theo logic câu. Dấu ?/! theo phần trích.', detailEn: 'Italicize books/albums/papers; quote chapters/articles/songs.' },
            { label: 'Parentheses ()', en: 'Our quarterly summit (now in its fifth year) opens Friday.', vi: 'Kẹp thông tin bổ sung nhẹ hoặc đánh số ý (1), (2), (3)', detailEn: 'The sentence must still read cleanly if you delete the parentheses.' },
            { label: 'Ellipses (…)', en: 'Mid-sentence: "The rule … applies equally." · End: "Silence fell…."', vi: 'Lược bỏ phần trích dẫn hoặc thể hiện ngập ngừng trong lời thoại (3 chấm; cuối câu 4 chấm kiểu Mỹ)', detailEn: 'Never use ellipses to replace commas in professional emails.' },
            { label: 'Brackets [ ]', en: 'He wrote, "They [the suppliers] missed two deadlines."', vi: 'Chèn lời giải thích/chỉnh đại từ CỦA NGƯỜI BIÊN TẬP vào trong câu trích dẫn nguyên văn', detailEn: 'Also acts as parentheses inside existing parentheses.' }
          ]
        }
      ]
    },

    /* ===================== SHEET 3: STYLE, RHETORIC & PERSUASION ===================== */
    {
      id: 'style',
      num: 3,
      icon: '🎨',
      color: 'orange',
      titleVi: 'Văn phong, Tu từ & Nghệ thuật Thuyết phục',
      titleEn: 'Style, Rhetoric & Persuasive Writing',
      subVi: 'Nâng cấp từ vựng, 4 trụ cột Logos/Pathos/Ethos/Kairos, 15 biện pháp tu từ, khử Cliché & 6 kiểu mở câu.',
      subEn: 'Diction upgrades, Logos/Pathos/Ethos/Kairos, 15 literary devices, cliché cuts & 6 sentence openers.',
      sections: [
        {
          id: 'tone-diction',
          titleVi: 'Tone, Diction & Sắc thái Hàm ý (Connotation)',
          titleEn: 'Tone, Specific Diction & Connotation Ladder',
          summaryVi: 'Một ý có thể nghe trung tính, tích cực hoặc tiêu cực chỉ nhờ chọn đúng một tính từ.',
          summaryEn: 'Replace vague abstract words with concrete sensory details and exact connotations.',
          pairs: [
            { tag: 'General → Specific', wrong: 'The commute was really bad during the storm.', right: 'Bitter winds whipped sideways rain across the platform, turning a twenty-minute ride into an hour-long crawl.', noteVi: 'Đưa chi tiết cụ thể (âm thanh, thời tiết, con số) thay cho tính từ mờ nhạt như bad/good/nice.', noteEn: 'Swap vague labels ("bad", "nice") for vivid sensory images and concrete facts.', speak: 'Bitter winds whipped sideways rain across the platform, turning a twenty-minute ride into an hour-long crawl.' },
            { tag: 'Show, Don’t Tell', wrong: 'Hannah felt nervous before the keynote.', right: 'Hannah re-checked her cue cards twice, tapping a quiet rhythm against the podium as the lights dimmed.', noteVi: 'Miêu tả hành động để người đọc tự cảm nhận cảm xúc thay vì nói thẳng tên cảm xúc.', noteEn: 'Show observable behavior instead of only naming the emotion.' }
          ],
          rows: [
            { label: 'Neutral / + / −', en: 'inexpensive (neutral) · affordable / good value (+) · cheap (−)', vi: 'Rẻ: trung tính / tích cực / chê chất lượng kém', detailEn: 'Always test whether your synonym carries hidden praise or criticism.' },
            { label: 'Neutral / + / −', en: 'persistent (neutral) · determined (+) · stubborn (−)', vi: 'Kiên trì: trung tính / khen quyết tâm / chê bướng bỉnh', detailEn: 'Same habit — totally different attitude!' },
            { label: 'Neutral / + / −', en: 'well-known (neutral) · celebrated (+) · notorious (−)', vi: 'Nổi tiếng: trung tính / được tôn vinh / tai tiếng', detailEn: 'Match your tone to your audience and purpose.' }
          ]
        },
        {
          id: 'persuasion',
          titleVi: '4 Trụ cột Thuyết phục: Logos, Pathos, Ethos & Kairos',
          titleEn: '4 Modes of Persuasion (Logos, Pathos, Ethos, Kairos)',
          summaryVi: 'Dùng trong thuyết trình, đàm phán, viết đề xuất (proposal) và keynote C1–C2.',
          summaryEn: 'Combine logic, emotion, credibility, and timing to move any audience.',
          rows: [
            { label: 'Logos (Lý trí)', en: '"Pilot teams cut onboarding time by 34% in six weeks, saving $18,000 per quarter."', vi: 'Thuyết phục bằng số liệu, bằng chứng kiểm chứng và suy luận nhân quả', detailEn: 'Answers: "Does this make logical sense?"', speak: 'Pilot teams cut onboarding time by thirty-four percent in six weeks.' },
            { label: 'Pathos (Cảm xúc)', en: '"Imagine parents finishing work on time to eat dinner together instead of staring at a late commute."', vi: 'Chạm tới cảm xúc, giá trị sống và câu chuyện con người cụ thể', detailEn: 'Answers: "Why should I care deeply about this?"', speak: 'Imagine parents finishing work on time to eat dinner together.' },
            { label: 'Ethos (Uy tín)', en: '"After auditing 140 supply chains across Asia, our engineers recommend starting with a dual-vendor test."', vi: 'Khẳng định độ tin cậy nhờ kinh nghiệm thực tế, chuyên môn và thái độ công tâm', detailEn: 'Answers: "Why should I trust the speaker?"' },
            { label: 'Kairos (Thời điểm)', en: '"With renewal talks opening in ten days, waiting until next quarter means losing our leverage today."', vi: 'Tận dụng ĐÚNG THỜI ĐIỂM cấp bách để người nghe hành động ngay lập tức', detailEn: 'Answers: "Why must we act right now?"', speak: 'With renewal talks opening in ten days, waiting until next quarter means losing our leverage.' }
          ]
        },
        {
          id: 'literary-devices',
          titleVi: '15 Biện pháp Tu từ & 3 Kiểu Irony',
          titleEn: '15 Literary Devices & 3 Types of Irony',
          summaryVi: 'Nhận ra ẩn ý trong báo chí, sách, diễn thuyết và làm câu nói thêm giàu hình ảnh.',
          summaryEn: 'High-impact figurative tools used across speeches, journalism, and everyday wit.',
          rows: [
            { label: 'Simile / Metaphor', en: 'Simile: "fast like a spark" · Metaphor: "Time is a quiet thief."', vi: 'So sánh (có like/as) vs. Ẩn dụ trực tiếp (không có like/as)', detailEn: 'Analogy extends a comparison to clarify a complex concept.' },
            { label: 'Analogy', en: '"A clear agenda is a trail map: it keeps everyone heading toward the same summit."', vi: 'Phép loại suy: giải thích ý khó bằng hình ảnh quen thuộc tương đồng', detailEn: 'Beloved in executive keynotes and teaching.' },
            { label: 'Dramatic Irony', en: 'We know the contract contains a hidden fee, yet the buyer signs with a huge smile.', vi: 'Trớ trêu kịch tính: khán giả biết sự thật mà nhân vật chưa biết', detailEn: 'Builds suspense in stories and case studies.' },
            { label: 'Situational Irony', en: 'A cybersecurity vendor gets hacked after posting a blog bragging about zero flaws.', vi: 'Trớ trêu tình huống: kết quả trái ngược hoàn toàn với kỳ vọng hợp lý', detailEn: 'Unexpected twist between expectation and outcome.' },
            { label: 'Verbal Irony', en: 'Stepping into a downpour with no umbrella: "Ah, ideal picnic weather."', vi: 'Mỉa mai bằng lời: nói một đằng hiểu ngược lại (thường qua phóng đại/nói giảm)', detailEn: 'Context and vocal tone flip the literal meaning.' },
            { label: 'Foreshadowing', en: '"Little did we know, that quiet Tuesday email would reshape our entire product roadmap."', vi: 'Báo trước điềm báo: gợi mở tinh tế về biến cố sắp xảy ra', detailEn: 'Hooks listeners early in storytelling.' },
            { label: 'Onomatopoeia / Allit.', en: 'Onomatopoeia: sizzle, crunch, hum · Alliteration: "clear, calm, and consistent"', vi: 'Từ tượng thanh vs. Điệp phụ âm đầu tạo nhạc điệu dễ nhớ', detailEn: 'Alliteration makes slogans and speech titles stick.' },
            { label: 'Personification', en: '"The deadline glared at us from the whiteboard."', vi: 'Nhân hóa: gán hành vi/cảm xúc con người cho đồ vật hoặc khái niệm', detailEn: 'Turns dry reports into vivid narrative moments.' },
            { label: 'Hyperbole / Under.', en: 'Hyperbole: "a million tabs open" · Understatement: "Losing half our servers was a slight hiccup."', vi: 'Phóng đại để gây ấn tượng vs. Nói giảm hài khô (rất đặc trưng kiểu Anh)', detailEn: 'Understatement amplifies impact through calm restraint.' },
            { label: 'Symbolism / Allusion', en: 'Symbolism: an olive branch = peace · Allusion: "That blind spot was our Achilles’ heel."', vi: 'Biểu tượng vs. Điển tích ám chỉ văn học/thần thoại/lịch sử', detailEn: 'Allusions compress big cultural ideas into two or three words.' },
            { label: 'Oxymoron / Euphemism', en: 'Oxymoron: "deafening silence, open secret" · Euphemism: "let go" (= fired), "passed away" (= died)', vi: 'Nghịch ngữ (2 từ trái nghĩa đứng cạnh) vs. Uyển ngữ (nói khéo tránh gây sốc)', detailEn: 'Euphemisms soften sensitive topics in diplomacy and HR.' },
            { label: 'Pun', en: '"Time flies like an arrow; fruit flies like a banana."', vi: 'Chơi chữ dựa trên từ đồng âm hoặc đa nghĩa để gây cười', detailEn: 'Great for headlines and icebreakers — use sparingly!' }
          ]
        },
        {
          id: 'cliches-redundancy',
          titleVi: '10 Cliché sáo mòn → Từ thay thế sắc nét & Khử thừa chữ',
          titleEn: '10 Cliché Fixes & Eliminating Redundancy',
          summaryVi: 'Thay cụm sáo rỗng bằng động từ/tính từ gọn và chính xác hơn gấp đôi.',
          summaryEn: 'Strip tired idioms and bloated fillers from serious writing.',
          pairs: [
            { tag: 'Cliché #1', wrong: 'in this day and age', right: 'today / currently', noteVi: 'Gọn 1 từ, sang hơn hẳn.', noteEn: 'One crisp word beats five padded words.' },
            { tag: 'Cliché #2', wrong: 'last but not least', right: 'finally / last', noteVi: 'Bớt nhàm trong kết luận thuyết trình.', noteEn: 'Fresh endings beat worn-out transitions.' },
            { tag: 'Cliché #3', wrong: 'see eye to eye', right: 'agree', noteVi: 'Chính xác hơn trong báo cáo chính thức.', noteEn: 'Direct verbs strengthen business prose.' },
            { tag: 'Cliché #4', wrong: 'think outside the box', right: 'approach creatively / rethink', noteVi: 'Cụm sáo số 1 trong CV & họp công sở!', noteEn: 'Overused in résumés and pitch decks.' },
            { tag: 'Cliché #5', wrong: 'at the end of the day', right: 'ultimately / in practice', noteVi: 'Tránh lặp lại trong cùng một cuộc họp.', noteEn: 'Keep the casual phrase out of formal memos.' },
            { tag: 'Cliché #6', wrong: 'let the cat out of the bag', right: 'reveal / disclose', noteVi: 'Giữ thành ngữ cho nói chuyện thân mật; dùng từ gọn khi viết.', noteEn: 'Prefer exact verbs in formal documents.' },
            { tag: 'Cliché #7', wrong: 'play it by ear', right: 'improvise / decide as we go', noteVi: 'Diễn đạt rõ hành động cho đối tác quốc tế.', noteEn: 'Clearer for global teams.' },
            { tag: 'Cliché #8', wrong: 'as clear as mud', right: 'unclear / confusing', noteVi: 'Đỡ châm biếm khi cần góp ý chuyên nghiệp.', noteEn: 'More constructive in feedback.' },
            { tag: 'Cliché #9', wrong: 'grasp at straws', right: 'act desperately / try anything', noteVi: 'Nói thẳng tình trạng để nhanh giải quyết.', noteEn: 'Clearer diagnosis.' },
            { tag: 'Cliché #10', wrong: 'bent out of shape', right: 'upset / frustrated', noteVi: 'Chuyên nghiệp và dễ dịch hơn.', noteEn: 'Neutral and exact.' },
            { tag: 'Redundancy', wrong: 'In my personal opinion, the reason why the project failed is due to the fact that there were too many meetings.', right: 'The project failed because we held too many meetings.', noteVi: 'Cắt 22 từ xuống còn 9 từ mà ý sắc hơn gấp bội!', noteEn: 'Trimmed from 22 words down to 9 with zero meaning lost.', speak: 'The project failed because we held too many meetings.' }
          ]
        },
        {
          id: 'register-pov-variety',
          titleVi: '3 Ngữ vực, 3 Ngôi kể & 6 Cách mở đầu câu',
          titleEn: 'Register, Point of View, Sentence Variety & Citations',
          summaryVi: 'Thay đổi nhịp câu (bớt Choppy/Tedious) và trích dẫn đúng chuẩn học thuật.',
          summaryEn: 'Match register & POV to your audience, vary openers, and cite smoothly.',
          rows: [
            { label: 'Formal / Inf. / Acad.', en: 'Formal: "We appreciate your prompt reply." · Informal: "Thanks for getting back so fast!" · Academic: "The data indicates a positive correlation."', vi: 'Trang trọng (hợp đồng/báo cáo) · Thân mật (chat/bạn bè) · Học thuật (luận/nghiên cứu)', detailEn: 'Avoid contractions and slang in formal/academic contexts.' },
            { label: '1st / 2nd / 3rd POV', en: '1st (I/we): memoir, reflections · 2nd (you): guides, coaching · 3rd (they/he/she): research, news', vi: 'Ngôi 1 (cá nhân) · Ngôi 2 (hướng dẫn) · Ngôi 3 (khách quan, học thuật)', detailEn: 'Do not accidentally jump POV halfway through a paragraph.' },
            { label: '6 Sentence Openers', en: '1) Prep. phrase ("By noon, …") · 2) Participle ("Seeing the gap, …") · 3) Dependent clause ("Although costs rose, …") · 4) Infinitive ("To stay lean, …") · 5) Transition ("Meanwhile, …") · 6) Appositive ("A veteran coder, Lin …")', vi: 'Luân phiên 6 kiểu mở đầu để không câu nào cũng bắt đầu bằng "The / It / We / I"', detailEn: 'Breaks repetitive subject–verb–object monotony.' },
            { label: 'Quote vs. Paraphrase', en: 'Direct: According to Chen, "Clarity beats volume every time." · Paraphrase: Chen argues that clear writing outperforms lengthy prose (Chen).', vi: 'Trích nguyên văn → giữ ngoặc kép. Diễn giải lại bằng lời mình → bỏ ngoặc kép nhưng VẪN ghi nguồn!', detailEn: 'Always credit the source even when paraphrasing.' }
          ],
          pairs: [
            { tag: 'Choppy → Smooth', wrong: 'Our app launched in June. It had three tools. Users loved the timer. They requested dark mode. We added it in August.', right: 'Launched in June with just three tools, our app quickly won fans for its focus timer; by August, we added dark mode at their request.', noteVi: 'Gộp chuỗi câu ngắn cụt (choppy) bằng cụm phân từ và dấu chấm phẩy.', noteEn: 'Combine choppy short sentences into flowing varied clauses.', speak: 'Launched in June with just three tools, our app quickly won fans for its focus timer; by August, we added dark mode at their request.' }
          ]
        }
      ]
    },

    /* ===================== SHEET 4: WRITING PROCESS & ESSAY BLUEPRINT ===================== */
    {
      id: 'writing',
      num: 4,
      icon: '✍️',
      color: 'green',
      titleVi: 'Quy trình Viết 5 bước & Khung Bài luận',
      titleEn: 'Writing Process & Essay Blueprint',
      subVi: 'SOAPSTone, sơ đồ lập ý, 5 kiểu Hook mở bài, 3 kết bài, 9 nhóm từ nối, ký hiệu biên tập & mẫu Before/After.',
      subEn: 'SOAPSTone, organizers, 5 hooks, 3 conclusions, 9 transition groups, editing marks & a Before/After essay.',
      sections: [
        {
          id: 'process-soapstone',
          titleVi: 'Quy trình 5 bước (phi tuyến tính) & Khung SOAPSTone',
          titleEn: '5-Step Writing Process & SOAPSTone Planner',
          summaryVi: 'Đừng cố viết hoàn hảo ngay bản nháp đầu — tách riêng lập ý, viết nháp và biên tập!',
          summaryEn: 'Prewriting → Drafting → Revising → Editing → Publishing (loop back anytime).',
          rows: [
            { label: '5 Steps', en: '1. Prewriting → 2. Drafting → 3. Revising (ideas/flow) → 4. Editing (grammar/typos) → 5. Publishing (clean final)', vi: 'Quy trình lặp lại linh hoạt: viết xong thân bài rồi mới quay lại viết mở bài cũng rất hiệu quả!', detailEn: 'Never edit sentence commas while still brainstorming your main claim.' },
            { label: 'S · Speaker', en: 'Who is speaking — an analyst, peer, founder, or storyteller?', vi: 'Vai người viết quyết định giọng điệu và mức độ chuyên môn.', detailEn: 'Sets your credibility and perspective.' },
            { label: 'O · Occasion', en: 'What event, trend, or problem prompted this piece right now?', vi: 'Bối cảnh thời điểm và nguyên nhân khiến bạn phải viết.', detailEn: 'Anchors urgency and relevance.' },
            { label: 'A · Audience', en: 'Who reads this — executives, beginners, clients, or examiners?', vi: 'Người đọc quyết định từ vựng khó hay dễ, ngắn hay dài.', detailEn: 'Tailor vocabulary and tone to readers.' },
            { label: 'P · Purpose', en: 'Inform, persuade, summarize, explain a process, or entertain?', vi: 'Bạn muốn người đọc hiểu, tin, hay làm điều gì sau khi đọc xong?', detailEn: 'One clear verb keeps every paragraph focused.' },
            { label: 'S · Subject', en: 'Summarize the core topic in 1–2 razor-sharp sentences.', vi: 'Tóm tắt được chủ đề trong 1–2 câu tức là bạn đã đủ rõ ràng.', detailEn: 'If it takes a paragraph, narrow your scope.' },
            { label: 'T · Tone', en: 'Measured, encouraging, urgent, analytical, or witty?', vi: 'Thái độ xuyên suốt bài được tạo bởi từ ngữ, nhịp câu và hình ảnh.', detailEn: 'Keep tone consistent from hook to conclusion.' },
            { label: '4 Organizers', en: 'Venn Diagram (compare) · Word Web (brainstorm) · Sequential Chart (steps) · Story Map (plot)', vi: '4 sơ đồ lập ý nhanh trước khi viết dàn ý tuyến tính I–II–III', detailEn: 'Visual maps unlock stuck writers faster than blank bullet lists.' }
          ]
        },
        {
          id: 'essay-anatomy',
          titleVi: 'Giải phẫu Bài luận: 5 Hook Mở bài, 3 Kết bài & 3 Mẹo cắt gọt',
          titleEn: 'Essay Anatomy: 5 Hooks, 3 Conclusions & 3 Quick Checks',
          summaryVi: 'Tránh mở bài yếu ("I will write about…", định nghĩa từ điển) và kết bài thêm ý mới.',
          summaryEn: 'Open with energy, develop structured paragraphs, and close cleanly without new facts.',
          rows: [
            { label: '3 Essay Types', en: 'Analytical (break down & evaluate) · Expository (explain clearly) · Argumentative (claim + evidence)', vi: 'Phân tích · Thuyết minh/giải thích · Nghị luận thuyết phục', detailEn: 'Always state your Thesis Statement clearly at the end of the intro.' },
            { label: 'Hook 1 · Funnel', en: 'Broad context → narrow focus → thesis ("Most offices measure hours, yet output thrives on trust…")', vi: 'Hình phễu: từ bối cảnh rộng thu hẹp dần về luận điểm chính', detailEn: 'Classic, safe, and clear for exams like IELTS/TOEFL.' },
            { label: 'Hook 2 · Anecdote', en: 'Brief real moment ("At 6 p.m. on a rainy Friday, I deleted a four-page status report…")', vi: 'Kể một tình huống ngắn giàu hình ảnh rồi nối vào ý lớn', detailEn: 'Immediately creates emotional pull.' },
            { label: 'Hook 3 · Survey', en: 'Snapshot of contrasting views ("Some leaders swear by daily stand-ups; others call them friction…")', vi: 'Tổng quan hai luồng quan điểm trước khi chốt lập trường', detailEn: 'Ideal for Discuss Both Views essays.' },
            { label: 'Hook 4 · Quote', en: 'Crisp borrowed line tied directly to your thesis', vi: 'Trích 1 câu ngắn đắt giá và giải thích liên hệ ngay sau đó', detailEn: 'Avoid cliché quotes everyone uses.' },
            { label: 'Hook 5 · Scene', en: 'Sensory snapshot ("Rows of glowing monitors hum quietly after midnight…")', vi: 'Dựng khung cảnh cụ thể đưa người đọc bước thẳng vào câu chuyện', detailEn: 'Memorable for essays and keynote openings.' },
            { label: 'Paragraph (4 parts)', en: 'Topic sentence → Supporting details/evidence → Closing sentence → Transition bridge', vi: 'Mỗi đoạn chỉ giữ ĐÚNG 1 ý lớn, bám sát câu chủ đề', detailEn: 'Check that every detail actually supports the topic sentence.' },
            { label: '3 Conclusions', en: 'Summarizing (recap key points) · Editorial (final stance) · Reflective (what you learned)', vi: 'Tóm lược sắc gọn · Nhấn lập trường · Chiêm nghiệm bài học (không lặp nguyên văn mở bài!)', detailEn: 'Never introduce brand-new arguments in the final paragraph.' },
            { label: '3 Quick Checks', en: '1) Cut weak "I think/believe" · 2) Trim 30–50% bloat · 3) Prefer active verbs', vi: 'Bỏ rào đón thừa ("I think…"), thử cắt bớt 30% chữ, ưu tiên câu chủ động', detailEn: 'Stronger authority, tighter rhythm, clearer meaning.' }
          ]
        },
        {
          id: 'transitions-9',
          titleVi: 'Từ nối (Transition Words) — 9 Nhóm Thực chiến',
          titleEn: 'Transition Words & Phrases (9 Groups)',
          summaryVi: 'Dán chặt các câu và đoạn văn lại với nhau mà không lặp đi lặp lại "and / but / so".',
          summaryEn: 'Link paragraphs and arguments smoothly across nine logical functions.',
          badges: [
            { groupVi: '1. Bổ sung', groupEn: 'Addition', items: ['also', 'as well as', 'besides', 'furthermore', 'in addition', 'likewise', 'moreover', 'similarly'] },
            { groupVi: '2. Nguyên nhân – Kết quả', groupEn: 'Cause & Effect', items: ['as a result', 'because', 'consequently', 'for this reason', 'hence', 'since', 'therefore', 'thus'] },
            { groupVi: '3. So sánh giống', groupEn: 'Compare', items: ['equally', 'in comparison', 'in the same way', 'likewise', 'similarly'] },
            { groupVi: '4. Đối lập / Nhượng bộ', groupEn: 'Contrast', items: ['conversely', 'however', 'in contrast', 'instead', 'nevertheless', 'on the contrary', 'on the other hand', 'still', 'yet'] },
            { groupVi: '5. Khái quát', groupEn: 'Generalize', items: ['as a rule', 'broadly speaking', 'for the most part', 'generally', 'ordinarily', 'usually'] },
            { groupVi: '6. Nhấn mạnh', groupEn: 'Emphasis', items: ['above all', 'certainly', 'indeed', 'more importantly', 'notably', 'undoubtedly'] },
            { groupVi: '7. Nêu ví dụ', groupEn: 'Example', items: ['for example', 'for instance', 'in particular', 'namely', 'specifically', 'such as', 'to illustrate'] },
            { groupVi: '8. Trình tự thời gian', groupEn: 'Sequence', items: ['afterward', 'at first', 'first / next / finally', 'meanwhile', 'subsequently', 'while'] },
            { groupVi: '9. Tóm tắt / Kết', groupEn: 'Summarize', items: ['all in all', 'briefly', 'in brief', 'in conclusion', 'in sum', 'to summarize', 'ultimately'] }
          ]
        },
        {
          id: 'editing-marks',
          titleVi: 'Ký hiệu Biên tập & 4 Thói quen Rà lỗi Chuyên nghiệp',
          titleEn: 'Standard Editing Marks & 4 Revision Habits',
          summaryVi: 'Học cách nhìn bài mình bằng con mắt của một biên tập viên xa lạ.',
          summaryEn: 'Classic proofreading symbols plus four habits that catch hidden mistakes.',
          rows: [
            { label: 'sp (circled)', en: 'Spelling error — e.g., recieve → receive', vi: 'Sai chính tả (khoanh tròn chữ "sp" trên lề)' },
            { label: 'delete (loop)', en: 'Remove duplicate or unnecessary word', vi: 'Gạch xóa từ lặp hoặc chữ thừa' },
            { label: '^ (caret)', en: 'Insert missing word or letter', vi: 'Chèn thêm từ/chữ bị thiếu' },
            { label: '≡ (3 lines)', en: 'Capitalize this letter', vi: 'Viết hoa chữ cái' },
            { label: '/ (slash)', en: 'Make this letter lowercase', vi: 'Đổi sang chữ thường' },
            { label: '] (bracket)', en: 'Indent new paragraph', vi: 'Thụt đầu dòng đoạn mới' },
            { label: '⊙ (dot circle)', en: 'Insert period here', vi: 'Thêm dấu chấm hết câu' },
            { label: 'tr (squiggle)', en: 'Transpose — swap word/letter order (e.g., teh → the)', vi: 'Đảo thứ tự hai chữ/từ bị gõ ngược' },
            { label: '4 Revision Habits', en: '1) Revise in separate rounds · 2) Step away before proofing · 3) Read aloud to hear cadence · 4) Practice editing others’ drafts', vi: 'Sửa nhiều lượt cách giờ, nghỉ mắt trước khi đọc lại, đọc THÀNH TIẾNG để bắt câu vấp!', detailEn: 'Reading aloud catches missing words and awkward rhythm instantly.' }
          ]
        },
        {
          id: 'essay-compare',
          titleVi: 'So sánh Thực tế: Bài luận Bản nháp (Before) vs. Nâng cấp (After)',
          titleEn: 'Before vs. After Essay Comparison (Flexible Schedules)',
          summaryVi: 'Xem trực tiếp 7 nâng cấp biến 1 bài nháp rời rạc thành bài luận sắc nét, mạch lạc.',
          summaryEn: 'Original sample essay showing how concrete edits transform flat writing into persuasive prose.',
          essayCompare: {
            originalTitleVi: 'Bản nháp gốc (nhiều lặp từ, thiếu câu luận điểm & từ nối)',
            originalTitleEn: 'Original Draft (repetitive, weak focus & run-on)',
            originalParas: [
              'Many companies today let people work flexible hours. Flexible hours are good for workers. People like working flexible hours for different reasons.',
              'Workers save time when they do not commute every morning they feel less tired and can get more sleep. Also, working parents can take kids to school. Some people like coffee shops. Workers who have flexible hours are happier and they stay at their jobs longer.',
              'In conclusion, flexible hours are good and many companies should use them. I think flexible work is the future.'
            ],
            improvedTitleVi: 'Bản nâng cấp (luận điểm rõ, đa dạng cấu trúc câu, giàu bằng chứng)',
            improvedTitleEn: 'Improved Version (clear thesis, varied rhythm & crisp transitions)',
            improvedParas: [
              'As teams span wider time zones, rigid nine-to-five schedules no longer reflect how adults produce their best work. By prioritizing clear outcomes over clock-watching, flexible schedules boost both employee well-being and long-term retention.',
              'First, reclaiming daily commute hours directly improves focus. Parents can handle morning school drop-offs calmly instead of starting the day in heavy traffic, and workers finish urgent tasks during their natural peak energy hours. Consequently, teams report fewer burnout absences and noticeably stronger morale.',
              'Ultimately, flexibility does not lower standards—it shifts accountability toward real results. Organizations that embrace adaptable hours today earn the loyalty and sharper creativity of tomorrow’s workforce.'
            ],
            breakdown: [
              { weakVi: 'Không có thesis rõ ràng', weakEn: 'No clear thesis statement', strongVi: 'Thesis chốt rõ 2 lợi ích ở cuối mở bài', strongEn: 'Crisp thesis previews both benefits', example: 'flexible schedules boost both employee well-being and long-term retention' },
              { weakVi: 'Mở đầu sáo rỗng, ngắn cụt', weakEn: 'Flat, choppy opener', strongVi: 'Mở bằng mệnh đề bối cảnh rộng → hẹp', strongEn: 'Funnel hook using a complex opener', example: 'As teams span wider time zones, rigid nine-to-five schedules no longer reflect…' },
              { weakVi: 'Lỗi Run-on & lạc đề ("coffee shops")', weakEn: 'Run-on & off-topic detail', strongVi: 'Xóa chi tiết lạc đề, tách/nối câu chuẩn', strongEn: 'Cut distraction; repaired punctuation', example: 'Parents can handle morning school drop-offs calmly…' },
              { weakVi: 'Lặp từ "flexible hours" 4 lần', weakEn: 'Heavy word repetition', strongVi: 'Xoay vòng từ đồng nghĩa tự nhiên', strongEn: 'Varied phrasing', example: 'adaptable hours · outcomes over clock-watching' },
              { weakVi: 'Thiếu từ nối mạch lạc', weakEn: 'Missing logical transitions', strongVi: 'Dùng First / Consequently / Ultimately', strongEn: 'Clear signpost transitions', example: 'Consequently, teams report fewer burnout absences…' },
              { weakVi: 'Kết bài yếu ("I think…")', weakEn: 'Weak "I think" ending', strongVi: 'Kết bằng em-dash nhấn tương phản + tầm nhìn', strongEn: 'Strong editorial close', example: 'flexibility does not lower standards—it shifts accountability…' }
            ]
          }
        }
      ]
    }
  ]
};
