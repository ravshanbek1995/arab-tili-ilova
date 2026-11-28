window.TINGLASH_LESSONS = window.TINGLASH_LESSONS || {};

window.TINGLASH_LESSONS['1-dars'] = {
  id: '1-dars',
  level: 'A1',
  book: 'Bosqichli Arab Tili — Tinglash',
  title: 'اَلدَّرْسُ الْأَوَّلُ • اَلتَّعَارُفُ (1-dars: Tanishuv)',

  vocab: [
    { ar: 'طَالِبٌ — طُلَّابٌ', uz: "o'quvchi — o'quvchilar", cat: 'Ism' },
    { ar: 'مُعَلِّمٌ — مُعَلِّمُونَ', uz: "o'qituvchi — o'qituvchilar", cat: 'Ism' },
    { ar: 'صَدِيقٌ — أَصْدِقَاءُ', uz: "do'st — do'stlar", cat: 'Ism' },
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
    { ar: 'سَكَنَ — يَسْكُنُ', uz: 'yashamoq', cat: "Fe'l" },
    { ar: 'دَرَسَ — يَدْرُسُ', uz: "o'qimoq, o'rganmoq", cat: "Fe'l" },
    { ar: 'تَكَلَّمَ — يَتَكَلَّمُ', uz: 'gaplashmoq', cat: "Fe'l" },
    { ar: 'تَعَرَّفَ — يَتَعَرَّفُ', uz: 'tanishmoq', cat: "Fe'l" }
  ],

  exercises: [
    {
      key: 'A1.01.01',
      type: 'fillBlank',
      defaultAudio: 'audio/tinglash/a1-01-01.mp3',
      title: 'التَّمْرِينُ الْأَوَّلُ • أَكْمِلِ الْفَرَاغَاتِ (A1.01.01)',
      instruction: 'اِسْتَمِعْ إِلَى الْحِوَارِ مَرَّتَيْنِ، ثُمَّ أَكْمِلِ الْجُمَلَ. اُكْتُبْ كَلِمَةً أَوْ عِبَارَةً قَصِيرَةً.',
      items: [
        { id: 'fb1', before: 'يُوسُفُ ', after: ' جَدِيدٌ فِي الْمَدْرَسَةِ.' },
        { id: 'fb2', before: 'بَلَدُ يُوسُفَ: ', after: '' },
        { id: 'fb3', before: 'مَدِينَةُ يُوسُفَ: ', after: '' },
        { id: 'fb4', before: 'لُغَةُ يُوسُفَ: ', after: '' },
        { id: 'fb5', before: 'فِي حَقِيبَةِ يُوسُفَ بِطَاقَةُ ', after: '' }
      ]
    },
    {
      key: 'A1.01.02',
      type: 'mcq',
      defaultAudio: 'audio/tinglash/a1-01-02.mp3',
      title: 'التَّمْرِينُ الثَّانِي • اِخْتَرِ الْإِجَابَةَ الصَّحِيحَةَ (A1.01.02)',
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
    {
      key: 'A1.01.03',
      type: 'trueFalse',
      defaultAudio: 'audio/tinglash/a1-01-03.mp3',
      title: 'التَّمْرِينُ الثَّالِثُ • صَحِيحٌ أَمْ خَطَأٌ؟ (A1.01.03)',
      instruction: 'اِسْتَمِعْ إِلَى الْقِصَّةِ، ثُمَّ ضَعْ عَلَامَةً فِي الْمَكَانِ الْمُنَاسِبِ. اِسْتَمِعْ مَرَّةً أُولَى، ثُمَّ اسْتَمِعْ مَرَّةً ثَانِيَةً.',
      items: [
        { id: 'tf1', num: 1, text: 'فِي حَقِيبَةِ نَادِرٍ كِتَابٌ وَ قَلَمٌ وَ هَاتِفٌ.' },
        { id: 'tf2', num: 2, text: 'فِي فَصْلِ نَادِرٍ سَبْعَةُ طُلَّابٍ.' },
        { id: 'tf3', num: 3, text: 'اِسْمُ مُعَلِّمِ نَادِرٍ مَازِنٌ.' },
        { id: 'tf4', num: 4, text: 'يَدْرُسُ نَادِرٌ وَ مَازِنٌ اللُّغَةَ الْعَرَبِيَّةَ مَعًا.' },
        { id: 'tf5', num: 5, text: 'يَسْكُنُ نَادِرٌ فِي مَدِينَةِ نَمَنْغَانَ.' }
      ]
    },
    {
      key: 'A1.01.04',
      type: 'wordBox',
      defaultAudio: 'audio/tinglash/a1-01-04.mp3',
      title: 'التَّمْرِينُ الرَّابِعُ • الثَّرْوَةُ اللُّغَوِيَّةُ (A1.01.04)',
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
    {
      key: 'A1.01.05',
      type: 'dictation',
      defaultAudio: 'audio/tinglash/a1-01-05.mp3',
      title: 'التَّمْرِينُ الْخَامِسُ • اِسْتَمِعْ وَاكْتُبْ (A1.01.05)',
      instruction: 'اِسْتَمِعْ إِلَى النَّصِّ، ثُمَّ اكْتُبْهُ كَامِلًا فِي الْأَسْطُرِ الْآتِيَةِ.',
      rules: [
        '١. اِسْتَمِعْ إِلَى النَّصِّ كَامِلًا.',
        '٢. اُكْتُبْ عِنْدَ التَّوَقُّفِ.',
        '٣. رَاجِعْ كِتَابَتَكَ.'
      ]
    }
  ]
};

function escAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

window.renderTinglashLesson = function (lessonId, containerEl) {
  if (!containerEl) return;
  var key = lessonId || '1-dars';
  var lesson = window.TINGLASH_LESSONS[key];

  if (!lesson) {
    containerEl.innerHTML =
      '<div class="card">' +
      '<h3>4. Tinglash</h3>' +
      '<p>Tanlangan dars: <strong>' + escAttr(key) + '</strong>. Ushbu dars uchun <code>tinglash/' + escAttr(key) + ".js</code> fayli hali qo'shilmagan.</p>" +
      '</div>';
    return;
  }

  var scoreStorageKey = 'tinglash_score_' + lesson.id;
  var savedScore = localStorage.getItem(scoreStorageKey) || '';

  var vocabHtml = lesson.vocab.map(function (v) {
    return (
      '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#f8fafc;">' +
      '<div style="font-size:17px;font-weight:700;direction:rtl;text-align:right;color:#0f172a;">' + v.ar + '</div>' +
      '<div style="font-size:13px;color:#475569;margin-top:4px;">' + v.uz + ' <span style="color:#0f766e;font-weight:600;">(' + v.cat + ')</span></div>' +
      '</div>'
    );
  }).join('');

  function buildExerciseBody(ex) {
    if (ex.type === 'fillBlank') {
      return ex.items.map(function (it, idx) {
        return (
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;direction:rtl;text-align:right;">' +
          '<span style="font-weight:700;min-width:22px;">' + (idx + 1) + '.</span>' +
          '<span>' + it.before + '</span>' +
          '<input type="text" data-fb="' + it.id + '" class="field-input" dir="rtl" style="width:180px;display:inline-block;" placeholder="......" />' +
          '<span>' + it.after + '</span>' +
          '</div>'
        );
      }).join('');
    }

    if (ex.type === 'mcq') {
      return ex.items.map(function (q) {
        var opts = q.options.map(function (o) {
          return (
            '<label style="display:block;margin:6px 14px 0 0;cursor:pointer;">' +
            '<input type="radio" name="' + q.id + '" value="' + o.key + '" /> ' +
            '<strong>(' + o.key + ')</strong> ' + o.text +
            '</label>'
          );
        }).join('');
        return (
          '<div style="margin-bottom:14px;padding-bottom:10px;border-bottom:1px dashed #e2e8f0;direction:rtl;text-align:right;">' +
          '<div style="font-weight:700;">' + q.q + '</div>' + opts +
          '</div>'
        );
      }).join('');
    }

    if (ex.type === 'trueFalse') {
      return ex.items.map(function (t) {
        return (
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed #e2e8f0;direction:rtl;text-align:right;">' +
          '<div style="flex:1;min-width:220px;"><strong>' + t.num + '.</strong> ' + t.text + '</div>' +
          '<div style="display:flex;gap:14px;">' +
          '<label><input type="radio" name="' + t.id + '" value="sahih" /> صَحِيحٌ</label>' +
          '<label><input type="radio" name="' + t.id + '" value="khata" /> خَطَأٌ</label>' +
          '</div>' +
          '</div>'
        );
      }).join('');
    }

    if (ex.type === 'wordBox') {
      var rows = ex.items.map(function (w) {
        var opts = '<option value="">-- كَلِمَةٌ --</option>' + ex.words.map(function (word) {
          return '<option value="' + escAttr(word) + '">' + word + '</option>';
        }).join('');
        return (
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;direction:rtl;text-align:right;">' +
          '<strong>' + w.num + '.</strong>' +
          '<span>' + w.before + '</span>' +
          '<select data-wb="' + w.id + '" class="field-input" dir="rtl" style="width:150px;display:inline-block;">' + opts + '</select>' +
          '<span>' + w.after + '</span>' +
          '</div>'
        );
      }).join('');
      return (
        '<div style="padding:10px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;margin-bottom:12px;font-size:17px;font-weight:700;direction:rtl;text-align:center;">' +
        ex.words.join(' • ') +
        '</div>' + rows
      );
    }

    return (
      '<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:flex-end;direction:rtl;font-size:14px;font-weight:600;margin-bottom:10px;">' +
      ex.rules.map(function (r) { return '<span>' + r + '</span>'; }).join('') +
      '</div>' +
      '<textarea id="tinglashDictationInput" rows="6" class="field-input" dir="rtl" placeholder="اُكْتُبِ النَّصَّ هُنَا..."></textarea>'
    );
  }

  var exercisesHtml = lesson.exercises.map(function (ex) {
    var audioSrcStorageKey = 'tinglash_audio_' + lesson.id + '_' + ex.key;
    var textStorageKey = 'tinglash_script_' + lesson.id + '_' + ex.key;
    var savedAudioSrc = localStorage.getItem(audioSrcStorageKey) || ex.defaultAudio || '';
    var savedScriptText = localStorage.getItem(textStorageKey) || '';

    return (
      '<div class="card" data-ex-key="' + ex.key + '">' +
      '<h4 style="margin-top:0;direction:rtl;text-align:right;">' + ex.title + '</h4>' +
      '<p style="direction:rtl;text-align:right;color:#475569;">' + ex.instruction + '</p>' +

      '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:14px;">' +
      '<div style="font-size:13px;font-weight:700;color:#0f766e;margin-bottom:8px;">Mashq audio fayli (' + ex.key + ')</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">' +
      '<input type="text" class="field-input ex-audio-url" data-ex="' + ex.key + '" value="' + escAttr(savedAudioSrc) + '" placeholder="Audio fayl yo\'li yoki URL (masalan: audio/tinglash/a1-01-01.mp3)..." style="flex:1;min-width:220px;" />' +
      '<label class="btn-secondary" style="cursor:pointer;margin:0;">Audio tanlash' +
      '<input type="file" accept="audio/*" class="ex-audio-file" data-ex="' + ex.key + '" style="display:none;" />' +
      '</label>' +
      '<button type="button" class="btn-primary ex-save-audio" data-ex="' + ex.key + '">Audioni saqlash</button>' +
      '</div>' +
      '<audio controls class="ex-audio-player" data-ex="' + ex.key + '" src="' + escAttr(savedAudioSrc) + '" style="width:100%;"></audio>' +
      '</div>' +

      '<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:12px;margin-bottom:14px;">' +
      '<label class="field-label" style="margin:0 0 6px;font-weight:700;color:#92400e;">Shu mashqning audio/tinglash matni (tekshirish faqat shu matnga asoslanadi):</label>' +
      '<textarea rows="4" class="field-input ex-script-text" data-ex="' + ex.key + '" dir="auto" placeholder="Mashqqa tegishli tinglash matnini shu yerga kiriting...">' + escAttr(savedScriptText) + '</textarea>' +
      '</div>' +

      buildExerciseBody(ex) +

      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">' +
      '<button type="button" class="btn-secondary ex-check-btn" data-ex="' + ex.key + '">Matn bo\'yicha tekshirish</button>' +
      '</div>' +
      '<div class="ex-check-out" data-ex="' + ex.key + '" style="margin-top:12px;white-space:pre-wrap;line-height:1.7;font-weight:500;"></div>' +
      '</div>'
    );
  }).join('');

  containerEl.innerHTML =
    '<div class="card">' +
    '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
    '<h3 style="margin:0;">' + lesson.title + '</h3>' +
    '<span style="background:#dcfce7;color:#0f766e;padding:4px 10px;border-radius:12px;font-size:12px;font-weight:700;">' + lesson.level + ' • Fayl: tinglash/' + lesson.id + '.js</span>' +
    '</div>' +
    (savedScore ? '<div style="margin-top:10px;font-size:13px;font-weight:700;color:#0f766e;">Saqlangan umumiy natija: ' + escAttr(savedScore) + '</div>' : '') +
    '</div>' +

    '<div class="card">' +
    '<h4 style="margin-top:0;">مُفْرَدَاتُ الدَّرْسِ (Dars lug\'ati — audio va matn tekshiruvsiz)</h4>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;">' + vocabHtml + '</div>' +
    '</div>' +

    exercisesHtml +

    '<div class="card">' +
    '<h4 style="margin-top:0;">Dars natijasini saqlash</h4>' +
    '<button type="button" class="btn-primary" id="tinglashSaveScoreBtn">Natijani saqlash</button>' +
    '<div id="tinglashSaveStatus" style="margin-top:10px;font-weight:600;color:#15803d;"></div>' +
    '</div>';

  lesson.exercises.forEach(function (ex) {
    var audioSrcStorageKey = 'tinglash_audio_' + lesson.id + '_' + ex.key;
    var textStorageKey = 'tinglash_script_' + lesson.id + '_' + ex.key;

    var urlInp = containerEl.querySelector('.ex-audio-url[data-ex="' + ex.key + '"]');
    var fileInp = containerEl.querySelector('.ex-audio-file[data-ex="' + ex.key + '"]');
    var saveAudioBtn = containerEl.querySelector('.ex-save-audio[data-ex="' + ex.key + '"]');
    var playerEl = containerEl.querySelector('.ex-audio-player[data-ex="' + ex.key + '"]');
    var scriptTa = containerEl.querySelector('.ex-script-text[data-ex="' + ex.key + '"]');
    var checkBtn = containerEl.querySelector('.ex-check-btn[data-ex="' + ex.key + '"]');
    var outBox = containerEl.querySelector('.ex-check-out[data-ex="' + ex.key + '"]');

    if (scriptTa) {
      scriptTa.addEventListener('input', function () {
        localStorage.setItem(textStorageKey, scriptTa.value);
      });
    }

    if (saveAudioBtn && urlInp && playerEl) {
      saveAudioBtn.addEventListener('click', function () {
        var val = (urlInp.value || '').trim();
        localStorage.setItem(audioSrcStorageKey, val);
        playerEl.src = val;
      });
    }

    if (fileInp && urlInp && playerEl) {
      fileInp.addEventListener('change', function () {
        var f = fileInp.files && fileInp.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          var dataUrl = String(reader.result || '');
          urlInp.value = f.name;
          playerEl.src = dataUrl;
          try {
            localStorage.setItem(audioSrcStorageKey, dataUrl);
          } catch (e) {
            localStorage.setItem(audioSrcStorageKey, f.name);
          }
        };
        reader.readAsDataURL(f);
      });
    }

    if (checkBtn && outBox) {
      checkBtn.addEventListener('click', async function () {
        var sourceText = ((scriptTa && scriptTa.value) || '').trim();
        if (!sourceText) {
          outBox.style.color = '#dc2626';
          outBox.textContent = "Avval shu mashqning tinglash matnini kiriting. Matn bo'lmasa taxmin qilib tekshirilmaydi.";
          return;
        }

        if (typeof window.askAI !== 'function') {
          outBox.style.color = '#dc2626';
          outBox.textContent = 'AI moduli ulanmagan.';
          return;
        }

        var answers = [];
        if (ex.type === 'fillBlank') {
          ex.items.forEach(function (it, idx) {
            var inp = containerEl.querySelector('[data-fb="' + it.id + '"]');
            answers.push((idx + 1) + ') ' + it.before + '[____]' + it.after + ' -> Javob: ' + (inp && inp.value.trim() ? inp.value.trim() : "(bo'sh)"));
          });
        } else if (ex.type === 'mcq') {
          ex.items.forEach(function (q) {
            var ch = containerEl.querySelector('input[name="' + q.id + '"]:checked');
            answers.push(q.q + ' -> Tanlangan: ' + (ch ? ch.value : '(tanlanmagan)'));
          });
        } else if (ex.type === 'trueFalse') {
          ex.items.forEach(function (t) {
            var ch = containerEl.querySelector('input[name="' + t.id + '"]:checked');
            answers.push(t.num + ') ' + t.text + ' -> Javob: ' + (ch ? ch.value : '(tanlanmagan)'));
          });
        } else if (ex.type === 'wordBox') {
          ex.items.forEach(function (w) {
            var sel = containerEl.querySelector('[data-wb="' + w.id + '"]');
            answers.push(w.num + ') ' + w.before + '[____]' + w.after + ' -> Javob: ' + (sel && sel.value ? sel.value : '(tanlanmagan)'));
          });
        } else if (ex.type === 'dictation') {
          var dictTa = document.getElementById('tinglashDictationInput');
          answers.push('Yozilgan matn: ' + (dictTa && dictTa.value.trim() ? dictTa.value.trim() : "(bo'sh)"));
        }

        outBox.style.color = '#15803d';
        outBox.textContent = 'Kiritilgan matn asosida tekshirilmoqda...';

        var strictSystem =
          "Sen qat'iy tekshiruvchisan. Faqat quyida berilgan TINGLASH MATNI ichidagi fakt va so'zlarga tayan. " +
          "Hech qanday taxmin qilma, tashqi ma'lumot qo'shma, o'zingdan fakt o'ylab topma. " +
          'Agar biror javobning to\'g\'ri yoki noto\'g\'riligini TINGLASH MATNI da aniq tasdiqlab bo\'lmasa, "Matnda aniq ko\'rsatilmagan" deb yoz.';

        var prompt =
          'MASHQ: ' + ex.title + '\n\n' +
          'TINGLASH MATNI:\n"""\n' + sourceText + '\n"""\n\n' +
          "O'QUVCHI JAVOBLARI:\n" + answers.join('\n') + '\n\n' +
          "Har bir bandni faqat TINGLASH MATNI ga solishtirib to'g'ri/noto'g'ri ekanini ko'rsat, xato bo'lsa matndagi aniq o'rnini keltir va ball qo'y.";

        try {
          outBox.style.color = '#15803d';
          outBox.textContent = await window.askAI(prompt, strictSystem);
        } catch (err) {
          outBox.style.color = '#dc2626';
          outBox.textContent = 'Xato: ' + (err && err.message ? err.message : String(err));
        }
      });
    }
  });

  var saveScoreBtn = document.getElementById('tinglashSaveScoreBtn');
  var saveStatusE
