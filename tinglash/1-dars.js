window.TINGLASH_LESSONS = window.TINGLASH_LESSONS || {};

window.TINGLASH_LESSONS['1-dars'] = {
  id: '1-dars',
  level: 'A1',
  book: 'Bosqichli Arab Tili — Tinglash',
  title: 'اَلدَّرْسُ الْأَوَّلُ • اَلتَّعَارُفُ (1-dars: Tanishuv)',
  audioUrl: 'audio/tinglash/a1-01.mp3',

  vocab: [
    { ar: 'طَالِبٌ — طُلَّابٌ', uz: 'o‘quvchi — o‘quvchilar', cat: 'Ism' },
    { ar: 'مُعَلِّمٌ — مُعَلِّمُونَ', uz: 'o‘qituvchi — o‘qituvchilar', cat: 'Ism' },
    { ar: 'صَدِيقٌ — أَصْدِقَاءُ', uz: 'do‘st — do‘stlar', cat: 'Ism' },
    { ar: 'مَدْرَسَةٌ — مَدَارِسُ', uz: 'maktab — maktablar', cat: 'Ism' },
    { ar: 'فَصْلٌ — فُصُولٌ', uz: 'sinfxona — sinfxonalar', cat: 'Ism' },
    { ar: 'كِتَابٌ — كُتُبٌ', uz: 'kitob — kitoblar', cat: 'Ism' },
    { ar: 'حَقِيبَةٌ — حَقَائِبُ', uz: 'sumka — sumkalar', cat: 'Ism' },
    { ar: 'قَلَمٌ — أَقْلَامٌ', uz: 'ruchka — ruchkalar', cat: 'Ism' },
    { ar: 'بِطَاقَةٌ — بِطَاقَاتٌ', uz: 'karta — kartalar', cat: 'Ism' },
    { ar: 'مَدِينَةٌ — مُدُنٌ', uz: 'shahar — shaharlar', cat: 'Ism' },
    { ar: 'بَلَدٌ — بُلْدَانٌ', uz: 'mamlakat — mamlakatlar', cat: 'Ism' },
    { ar: 'اِسْمٌ — أَسْمَاءٌ', uz: 'ism — ismlar', cat: 'Ism' },
    { ar: 'رَقْمٌ — أَرْقَامٌ', uz: 'raqam — raqamlar', cat: 'Ism' },
    { ar: 'هَاتِفٌ — هَوَاتِفُ', uz: 'telefon — telefonlar', cat: 'Ism' },
    { ar: 'عُنْوَانٌ — عَنَاوِينُ', uz: 'manzil — manzillar', cat: 'Ism' },
    { ar: 'لُغَةٌ — لُغَاتٌ', uz: 'til — tillar', cat: 'Ism' },
    { ar: 'سَكَنَ — يَسْكُنُ', uz: 'yashamoq', cat: 'Fe’l' },
    { ar: 'دَرَسَ — يَدْرُسُ', uz: 'o‘qimoq, o‘rganmoq', cat: 'Fe’l' },
    { ar: 'تَكَلَّمَ — يَتَكَلَّمُ', uz: 'gaplashmoq', cat: 'Fe’l' },
    { ar: 'تَعَرَّفَ — يَتَعَرَّفُ', uz: 'tanishmoq', cat: 'Fe’l' }
  ],

  fillBlank: {
    code: 'A1.01.01',
    title: 'التَّمْرِينُ الْأَوَّلُ • أَكْمِلِ الْفَرَاغَاتِ',
    instruction: 'اِسْتَمِعْ إِلَى الْحِوَارِ مَرَّتَيْنِ، ثُمَّ أَكْمِلِ الْجُمَلَ. اُكْتُبْ كَلِمَةً أَوْ عِبَارَةً قَصِيرَةً.',
    items: [
      { id: 'fb1', before: 'يُوسُفُ ', after: ' جَدِيدٌ فِي الْمَدْرَسَةِ.' },
      { id: 'fb2', before: 'بَلَدُ يُوسُفَ: ', after: '' },
      { id: 'fb3', before: 'مَدِينَةُ يُوسُفَ: ', after: '' },
      { id: 'fb4', before: 'لُغَةُ يُوسُفَ: ', after: '' },
      { id: 'fb5', before: 'فِي حَقِيبَةِ يُوسُفَ بِطَاقَةُ ', after: '' }
    ]
  },

  mcq: {
    code: 'A1.01.02',
    title: 'التَّمْرِينُ الثَّانِي • اِخْتَرِ الْإِجَابَةَ الصَّحِيحَةَ',
    instruction: 'اِسْتَمِعْ إِلَى النَّصِّ، ثُمَّ اخْتَرْ حَرْفَ الْإِجَابَةِ الصَّحِيحَةِ.',
    items: [
      {
        id: 'mcq1',
        q: '1) مَا بَلَدُ سَامِرٍ؟',
        options: [
          { key: 'A', text: 'تُرْكِيَا.' },
          { key: 'B', text: 'كَازَاخِسْتَانُ.' },
          { key: 'C', text: 'أُوزْبِكِسْتَانُ.' }
        ]
      },
      {
        id: 'mcq2',
        q: '2) فِي أَيِّ مَدِينَةٍ يَسْكُنُ سَامِرٌ؟',
        options: [
          { key: 'A', text: 'طَاشْقَنْدُ.' },
          { key: 'B', text: 'بُخَارَى.' },
          { key: 'C', text: 'نَمَنْغَانُ.' }
        ]
      },
      {
        id: 'mcq3',
        q: '3) مَا اسْمُ مُعَلِّمِ سَامِرٍ؟',
        options: [
          { key: 'A', text: 'مَالِكٌ.' },
          { key: 'B', text: 'سَعِيدٌ.' },
          { key: 'C', text: 'حَسَنٌ.' }
        ]
      },
      {
        id: 'mcq4',
        q: '4) مَاذَا فِي حَقِيبَةِ سَامِرٍ؟',
        options: [
          { key: 'A', text: 'كِتَابٌ وَ قَلَمٌ وَ بِطَاقَةٌ.' },
          { key: 'B', text: 'كِتَابٌ وَ هَاتِفٌ وَ مِفْتَاحٌ.' },
          { key: 'C', text: 'قَلَمٌ وَ هَاتِفٌ وَ دَفْتَرٌ.' }
        ]
      },
      {
        id: 'mcq5',
        q: '5) مَاذَا يَدْرُسُ سَامِرٌ وَ مَالِكٌ مَعًا؟',
        options: [
          { key: 'A', text: 'اللُّغَةُ الْأُوزْبِكِيَّةُ.' },
          { key: 'B', text: 'اللُّغَةُ الْعَرَبِيَّةُ.' },
          { key: 'C', text: 'اللُّغَةُ الْإِنْجِلِيزِيَّةُ.' }
        ]
      }
    ]
  },

  trueFalse: {
    code: 'A1.01.03',
    title: 'التَّمْرِينُ الثَّالِثُ • صَحِيحٌ أَمْ خَطَأٌ؟',
    instruction: 'اِسْتَمِعْ إِلَى الْقِصَّةِ، ثُمَّ ضَعْ عَلَامَةً فِي الْمَكَانِ الْمُنَاسِبِ. اِسْتَمِعْ مَرَّةً أُولَى، ثُمَّ اسْتَمِعْ مَرَّةً ثَانِيَةً.',
    items: [
      { id: 'tf1', num: 1, text: 'فِي حَقِيبَةِ نَادِرٍ كِتَابٌ وَ قَلَمٌ وَ هَاتِفٌ.' },
      { id: 'tf2', num: 2, text: 'فِي فَصْلِ نَادِرٍ سَبْعَةُ طُلَّابٍ.' },
      { id: 'tf3', num: 3, text: 'اِسْمُ مُعَلِّمِ نَادِرٍ مَازِنٌ.' },
      { id: 'tf4', num: 4, text: 'يَدْرُسُ نَادِرٌ وَ مَازِنٌ اللُّغَةَ الْعَرَبِيَّةَ مَعًا.' },
      { id: 'tf5', num: 5, text: 'يَسْكُنُ نَادِرٌ فِي مَدِينَةِ نَمَنْغَانَ.' }
    ]
  },

  wordBox: {
    code: 'A1.01.04',
    title: 'التَّمْرِينُ الرَّابِعُ • الثَّرْوَةُ اللُّغَوِيَّةُ',
    instruction: 'اِخْتَرِ الْكَلِمَةَ الْمُنَاسِبَةَ مِنَ الصُّنْدُوقِ. اِسْتَعْمِلْ كُلَّ كَلِمَةٍ مَرَّةً وَاحِدَةً.',
    words: ['يَتَكَلَّمُ', 'بِطَاقَةٌ', 'قَلَمٌ', 'فَصْلٌ', 'يَسْكُنُ'],
    items: [
      { id: 'wb1', num: 1, before: 'سَامِرٌ ', after: ' فِي مَدِينَةِ طَاشْقَنْدَ.' },
      { id: 'wb2', num: 2, before: 'هَذَا ', after: ' صَغِيرٌ، وَ فِيهِ خَمْسَةُ طُلَّابٍ.' },
      { id: 'wb3', num: 3, before: 'فِي يَدِي ', after: ' أَزْرَقُ.' },
      { id: 'wb4', num: 4, before: 'اِسْمِي وَ رَقْمُ هَاتِفِي فِي ', after: ' .' },
      { id: 'wb5', num: 5, before: 'صَدِيقِي ', after: ' بِاللُّغَةِ الْعَرَبِيَّةِ قَلِيلًا.' }
    ]
  },

  dictation: {
    code: 'A1.01.05',
    title: 'التَّمْرِينُ الْخَامِسُ • اِسْتَمِعْ وَاكْتُبْ',
    instruction: 'اِسْتَمِعْ إِلَى النَّصِّ، ثُمَّ اكْتُبْهُ كَامِلًا فِي الْأَسْطُرِ الْآتِيَةِ.',
    rules: [
      '١. اِسْتَمِعْ إِلَى النَّصِّ كَامِلًا.',
      '٢. اُكْتُبْ عِنْدَ التَّوَقُّفِ.',
      '٣. رَاجِعْ كِتَابَتَكَ.'
    ]
  }
};

window.renderTinglashLesson = function (lessonId, containerEl) {
  if (!containerEl) return;
  var key = lessonId || '1-dars';
  var lesson = window.TINGLASH_LESSONS[key];
  if (!lesson) {
    containerEl.innerHTML =
      '<div class="card">' +
        '<h3>🎧 4. Tinglash</h3>' +
        '<p>Tanlangan dars: <strong>' + key + '</strong>. Ushbu dars uchun <code>tinglash/' + key + '.js</code> fayli hali qo‘shilmagan.</p>' +
      '</div>';
    return;
  }

  var storageKey = 'tinglash_score_' + lesson.id;
  var savedScore = localStorage.getItem(storageKey) || '';

  var vocabHtml = lesson.vocab.map(function (v) {
    return '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#f8fafc;">' +
      '<div style="font-size:17px;font-weight:700;direction:rtl;text-align:right;color:#0f172a;">' + v.ar + '</div>' +
      '<div style="font-size:13px;color:#475569;margin-top:4px;">' + v.uz + ' <span style="color:#0f766e;font-weight:600;">(' + v.cat + ')</span></div>' +
      '</div>';
  }).join('');

  var fbHtml = lesson.fillBlank.items.map(function (it, idx) {
    return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;direction:rtl;text-align:right;">' +
      '<span style="font-weight:700;min-width:22px;">' + (idx + 1) + '.</span>' +
      '<span>' + it.before + '</span>' +
      '<input type="text" data-fb="' + it.id + '" class="field-input" dir="rtl" style="width:180px;display:inline-block;" placeholder="......" />' +
      '<span>' + it.after + '</span>' +
      '</div>';
  }).join('');

  var mcqHtml = lesson.mcq.items.map(function (q) {
    var opts = q.options.map(function (o) {
      return '<label style="display:block;margin:6px 14px 0 0;cursor:pointer;">' +
        '<input type="radio" name="' + q.id + '" value="' + o.key + '" /> ' +
        '<strong>(' + o.key + ')</strong> ' + o.text +
        '</label>';
    }).join('');
    return '<div style="margin-bottom:14px;padding-bottom:10px;border-bottom:1px dashed #e2e8f0;direction:rtl;text-align:right;">' +
      '<div style="font-weight:700;">' + q.q + '</div>' + opts +
      '</div>';
  }).join('');

  var tfHtml = lesson.trueFalse.items.map(function (t) {
    return '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed #e2e8f0;direction:rtl;text-align:right;">' +
      '<div style="flex:1;min-width:220px;"><strong>' + t.num + '.</strong> ' + t.text + '</div>' +
      '<div style="display:flex;gap:14px;">' +
        '<label><input type="radio" name="' + t.id + '" value="sahih" /> صَحِيحٌ</label>' +
        '<label><input type="radio" name="' + t.id + '" value="khata" /> خَطَأٌ</label>' +
      '</div>' +
      '</div>';
  }).join('');

  var wbHtml = lesson.wordBox.items.map(function (w) {
    var opts = '<option value="">-- كَلِمَةٌ --</option>' + lesson.wordBox.words.map(function (word) {
      return '<option value="' + word + '">' + word + '</option>';
    }).join('');
    return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;direction:rtl;text-align:right;">' +
      '<strong>' + w.num + '.</strong>' +
      '<span>' + w.before + '</span>' +
      '<select data-wb="' + w.id + '" class="field-input" dir="rtl" style="width:150px;display:inline-block;">' + opts + '</select>' +
      '<span>' + w.after + '</span>' +
      '</div>';
  }).join('');

  containerEl.innerHTML =
    '<div class="card">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
        '<h3 style="margin:0;">🎧 ' + lesson.title + '</h3>' +
        '<span style="background:#dcfce7;color:#0f766e;padding:4px 10px;border-radius:12px;font-size:12px;font-weight:700;">' + lesson.level + ' • Fayl: tinglash/' + lesson.id + '.js</span>' +
      '</div>' +
      '<p style="color:#475569;font-size:13px;margin:8px 0 10px;">Audio fayl manzili: <code>' + lesson.audioUrl + '</code></p>' +
      '<audio controls src="' + lesson.audioUrl + '" style="width:100%;"></audio>' +
      (savedScore ? '<div style="margin-top:10px;font-size:13px;font-weight:700;color:#0f766e;">Saqlangan natija: ' + savedScore + '</div>' : '') +
    '</div>' +

    '<div class="card">' +
      '<h4 style="margin-top:0;">📖 مُفْرَدَاتُ الدَّرْسِ (Dars lug‘ati)</h4>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;">' + vocabHtml + '</div>' +
    '</div>' +

    '<div class="card">' +
      '<h4 style="margin-top:0;direction:rtl;text-align:right;">' + lesson.fillBlank.title + '</h4>' +
      '<p style="direction:rtl;text-align:right;color:#475569;">' + lesson.fillBlank.instruction + '</p>' +
      fbHtml +
    '</div>' +

    '<div class="card">' +
      '<h4 style="margin-top:0;direction:rtl;text-align:right;">' + lesson.mcq.title + '</h4>' +
      '<p style="direction:rtl;text-align:right;color:#475569;">' + lesson.mcq.instruction + '</p>' +
      mcqHtml +
    '</div>' +

    '<div class="card">' +
      '<h4 style="margin-top:0;direction:rtl;text-align:right;">' + lesson.trueFalse.title + '</h4>' +
      '<p style="direction:rtl;text-align:right;color:#475569;">' + lesson.trueFalse.instruction + '</p>' +
      tfHtml +
    '</div>' +

    '<div class="card">' +
      '<h4 style="margin-top:0;direction:rtl;text-align:right;">' + lesson.wordBox.title + '</h4>' +
      '<p style="direction:rtl;text-align:right;color:#475569;">' + lesson.wordBox.instruction + '</p>' +
      '<div style="padding:10px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;margin-bottom:12px;font-size:17px;font-weight:700;direction:rtl;text-align:center;">' +
        lesson.wordBox.words.join(' • ') +
      '</div>' +
      wbHtml +
    '</div>' +

    '<div class="card">' +
      '<h4 style="margin-top:0;direction:rtl;text-align:right;">' + lesson.dictation.title + '</h4>' +
      '<p style="direction:rtl;text-align:right;color:#475569;">' + lesson.dictation.instruction + '</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:flex-end;direction:rtl;font-size:14px;font-weight:600;margin-bottom:10px;">' +
        lesson.dictation.rules.map(function (r) { return '<span>' + r + '</span>'; }).join('') +
      '</div>' +
      '<textarea id="tinglashDictationInput" rows="6" class="field-input" dir="rtl" placeholder="اُكْتُبِ النَّصَّ هُنَا..."></textarea>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">' +
        '<button type="button" class="btn-primary" id="tinglashSaveScoreBtn">Natijani saqlash</button>' +
        '<button type="button" class="btn-secondary" id="tinglashAiCheckBtn">AI bilan tekshirish</button>' +
      '</div>' +
      '<div id="tinglashCheckResult" style="margin-top:12px;white-space:pre-wrap;line-height:1.7;font-weight:500;"></div>' +
    '</div>';

  var saveBtn = document.getElementById('tinglashSaveScoreBtn');
  var aiBtn = document.getElementById('tinglashAiCheckBtn');
  var outEl = document.getElementById('tinglashCheckResult');

  function collectSummary() {
    var lines = ['Dars: ' + lesson.title];
    lesson.fillBlank.items.forEach(function (it, i) {
      var inp = containerEl.querySelector('[data-fb="' + it.id + '"]');
      lines.push('A1.01.01 #' + (i + 1) + ': ' + (inp && inp.value.trim() ? inp.value.trim() : '(bo‘sh)'));
    });
    lesson.mcq.items.forEach(function (q, i) {
      var checked = containerEl.querySelector('input[name="' + q.id + '"]:checked');
      lines.push('A1.01.02 #' + (i + 1) + ': ' + (checked ? checked.value : '(tanlanmagan)'));
    });
    lesson.trueFalse.items.forEach(function (t) {
      var checked = containerEl.querySelector('input[name="' + t.id + '"]:checked');
      lines.push('A1.01.03 #' + t.num + ': ' + (checked ? checked.value : '(tanlanmagan)'));
    });
    lesson.wordBox.items.forEach(function (w) {
      var sel = containerEl.querySelector('[data-wb="' + w.id + '"]');
      lines.push('A1.01.04 #' + w.num + ': ' + (sel && sel.value ? sel.value : '(tanlanmagan)'));
    });
    var dictVal = (document.getElementById('tinglashDictationInput').value || '').trim();
    lines.push('A1.01.05 (Imlo): ' + (dictVal || '(yozilmagan)'));
    return lines.join('\n');
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      var filled = 0;
      var total = lesson.fillBlank.items.length + lesson.mcq.items.length + lesson.trueFalse.items.length + lesson.wordBox.items.length + 1;
      lesson.fillBlank.items.forEach(function (it) {
        var inp = containerEl.querySelector('[data-fb="' + it.id + '"]');
        if (inp && inp.value.trim()) filled++;
      });
      lesson.mcq.items.forEach(function (q) {
        if (containerEl.querySelector('input[name="' + q.id + '"]:checked')) filled++;
      });
      lesson.trueFalse.items.forEach(function (t) {
        if (containerEl.querySelector('input[name="' + t.id + '"]:checked')) filled++;
      });
      lesson.wordBox.items.forEach(function (w) {
        var sel = containerEl.querySelector('[data-wb="' + w.id + '"]');
        if (sel && sel.value) filled++;
      });
      var dictVal = (document.getElementById('tinglashDictationInput').value || '').trim();
      if (dictVal) filled++;

      var pct = Math.round((filled / total) * 100);
      var label = filled + '/' + total + ' qism to‘ldirildi (' + pct + '%)';
      localStorage.setItem(storageKey, label);
      outEl.style.color = '#15803d';
      outEl.textContent = 'Saqlandi: ' + label;
    });
  }

  if (aiBtn && typeof window.askAI === 'function') {
    aiBtn.addEventListener('click', async function () {
      outEl.style.color = '#15803d';
      outEl.textContent = 'AI tekshirmoqda...';
      try {
        var summary = collectSummary();
        var prompt =
          'Quyidagi arab tili A1 tinglash darsi javoblarini tahlil qil, imlo/harakat/so‘z tanlashdagi xatolarni tushuntir va 100 ballik tizimda bahola:\n\n' +
          summary;
        outEl.style.color = '#15803d';
        outEl.textContent = await window.askAI(prompt);
      } catch (e) {
        outEl.style.color = '#dc2626';
        outEl.textContent = 'Xato: ' + (e && e.message ? e.message : String(e));
      }
    });
  }
};
