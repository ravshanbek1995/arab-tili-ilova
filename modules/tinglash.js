(function () {
  var STORAGE_KEY = 'arab_tinglash_lessons_v2';
  var SCORES_KEY = 'arab_tinglash_scores_v2';
  var ACTIVE_LESSON_KEY = 'arab_tinglash_active_id';
  var DB_NAME = 'ArabTiliAudioDB';
  var STORE_NAME = 'audios';

  function openAudioDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function saveAudioBlob(key, file) {
    return openAudioDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(file, key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function loadAudioBlob(key) {
    return openAudioDB().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { resolve(null); };
      });
    }).catch(function () { return null; });
  }

  var DEFAULT_LESSON_1 = {
    id: 'lesson_a1_01',
    book: 'Bosqichli Arab Tili · Tinglash',
    level: 'A1',
    title: '1-dars: التَّعَارُفُ (Tanishuv)',
    transcript: '',
    vocab: [
      { ar: 'طَالِبٌ — طُلَّابٌ', uz: 'o‘quvchi — o‘quvchilar' },
      { ar: 'مُعَلِّمٌ — مُعَلِّمُونَ', uz: 'o‘qituvchi — o‘qituvchilar' },
      { ar: 'صَدِيقٌ — أَصْدِقَاءُ', uz: 'do‘st — do‘stlar' },
      { ar: 'مَدْرَسَةٌ — مَدَارِسُ', uz: 'maktab — maktablar' },
      { ar: 'فَصْلٌ — فُصُولٌ', uz: 'sinfxona — sinfxonalar' },
      { ar: 'كِتَابٌ — كُتُبٌ', uz: 'kitob — kitoblar' },
      { ar: 'حَقِيبَةٌ — حَقَائِبُ', uz: 'sumka — sumkalar' },
      { ar: 'قَلَمٌ — أَقْلَامٌ', uz: 'ruchka — ruchkalar' },
      { ar: 'بِطَاقَةٌ — بِطَاقَاتٌ', uz: 'karta — kartalar' },
      { ar: 'مَدِينَةٌ — مُدُنٌ', uz: 'shahar — shaharlar' },
      { ar: 'بَلَدٌ — بُلْدَانٌ', uz: 'mamlakat — mamlakatlar' },
      { ar: 'اِسْمٌ — أَسْمَاءٌ', uz: 'ism — ismlar' },
      { ar: 'رَقْمٌ — أَرْقَامٌ', uz: 'raqam — raqamlar' },
      { ar: 'هَاتِفٌ — هَوَاتِفُ', uz: 'telefon — telefonlar' },
      { ar: 'عُنْوَانٌ — عَنَاوِينُ', uz: 'manzil — manzillar' },
      { ar: 'لُغَةٌ — لُغَاتٌ', uz: 'til — tillar' },
      { ar: 'سَكَنَ — يَسْكُنُ', uz: 'yashamoq' },
      { ar: 'دَرَسَ — يَدْرُسُ', uz: 'o‘qimoq, o‘rganmoq' },
      { ar: 'تَكَلَّمَ — يَتَكَلَّمُ', uz: 'gaplashmoq' },
      { ar: 'تَعَرَّفَ — يَتَعَرَّفُ', uz: 'tanishmoq' }
    ],
    ex1: [
      { id: 1, before: 'يُوسُفُ', after: 'جَدِيدٌ فِي الْمَدْرَسَةِ.' },
      { id: 2, before: 'بَلَدُ يُوسُفَ:', after: '' },
      { id: 3, before: 'مَدِينَةُ يُوسُفَ:', after: '' },
      { id: 4, before: 'لُغَةُ يُوسُفَ:', after: '' },
      { id: 5, before: 'فِي حَقِيبَةِ يُوسُفَ بِطَاقَةُ', after: '' }
    ],
    ex2: [
      { id: 1, q: 'مَا بَلَدُ سَامِرٍ؟', opts: { A: 'تُرْكِيَا.', B: 'كَازَاخِسْتَانُ.', C: 'أُوزْبَكِسْتَانُ.' } },
      { id: 2, q: 'فِي أَيِّ مَدِينَةٍ يَسْكُنُ سَامِرٌ؟', opts: { A: 'طَاشْقَنْدُ.', B: 'بُخَارَى.', C: 'نَمَنْغَانُ.' } },
      { id: 3, q: 'مَا اسْمُ مُعَلِّمِ سَامِرٍ؟', opts: { A: 'مَالِكٌ.', B: 'سَعِيدٌ.', C: 'حَسَنٌ.' } },
      { id: 4, q: 'مَاذَا فِي حَقِيبَةِ سَامِرٍ؟', opts: { A: 'كِتَابٌ وَ قَلَمٌ وَ بِطَاقَةٌ.', B: 'كِتَابٌ وَ هَاتِفٌ وَ مِفْتَاحٌ.', C: 'قَلَمٌ وَ هَاتِفٌ وَ دَفْتَرٌ.' } },
      { id: 5, q: 'مَاذَا يَدْرُسُ سَامِرٌ وَ مَالِكٌ مَعًا؟', opts: { A: 'اللُّغَةَ الأُوزْبَكِيَّةَ.', B: 'اللُّغَةَ الْعَرَبِيَّةَ.', C: 'اللُّغَةَ الإِنْجِلِيزِيَّةَ.' } }
    ],
    ex3: [
      { id: 1, text: 'فِي حَقِيبَةِ نَادِرٍ كِتَابٌ وَ قَلَمٌ وَ هَاتِفٌ.' },
      { id: 2, text: 'فِي فَصْلِ نَادِرٍ سَبْعَةُ طُلَّابٍ.' },
      { id: 3, text: 'اِسْمُ مُعَلِّمِ نَادِرٍ مَازِنٌ.' },
      { id: 4, text: 'يَدْرُسُ نَادِرٌ وَ مَازِنٌ اللُّغَةَ الْعَرَبِيَّةَ مَعًا.' },
      { id: 5, text: 'يَسْكُنُ نَادِرٌ فِي مَدِينَةِ نَمَنْغَانَ.' }
    ],
    ex4Bank: ['يَتَكَلَّمُ', 'بِطَاقَةِ', 'قَلَمٌ', 'فَصْلٌ', 'يَسْكُنُ'],
    ex4: [
      { id: 1, before: 'سَامِرٌ', after: 'فِي مَدِينَةِ طَاشْقَنْدَ.', ans: 'يَسْكُنُ' },
      { id: 2, before: 'هٰذَا', after: 'صَغِيرٌ، وَ فِيهِ خَمْسَةُ طُلَّابٍ.', ans: 'فَصْلٌ' },
      { id: 3, before: 'فِي يَدِي', after: 'أَزْرَقُ.', ans: 'قَلَمٌ' },
      { id: 4, before: 'اِسْمِي وَ رَقْمُ هَاتِفِي فِي', after: '.', ans: 'بِطَاقَةِ' },
      { id: 5, before: 'صَدِيقِي', after: 'بِاللُّغَةِ الْعَرَبِيَّةِ قَلِيلًا.', ans: 'يَتَكَلَّمُ' }
    ],
    customTasksText: ''
  };

  function getLessons() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length > 0) return arr;
      }
    } catch (e) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify([DEFAULT_LESSON_1]));
    return [DEFAULT_LESSON_1];
  }

  function saveLessons(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function getScoresMap() {
    try {
      return JSON.parse(localStorage.getItem(SCORES_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  function saveLessonScore(lessonId, partKey, pts) {
    var map = getScoresMap();
    if (!map[lessonId]) map[lessonId] = { ex1: 0, ex2: 0, ex3: 0, ex4: 0, ex5: 0, updatedAt: '' };
    map[lessonId][partKey] = Math.max(0, Math.min(20, Number(pts) || 0));
    map[lessonId].updatedAt = new Date().toLocaleDateString('uz-UZ');
    localStorage.setItem(SCORES_KEY, JSON.stringify(map));
    renderScoreHeader();
  }

  function getLessonTotal(lessonId) {
    var s = getScoresMap()[lessonId] || {};
    return (s.ex1 || 0) + (s.ex2 || 0) + (s.ex3 || 0) + (s.ex4 || 0) + (s.ex5 || 0);
  }

  function speakArabic(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var clean = text.split('—')[0].trim();
      var u = new SpeechSynthesisUtterance(clean);
      u.lang = 'ar-SA';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  window._tlSeek = function (domId, sec) {
    var el = document.getElementById(domId);
    if (el) el.currentTime = Math.max(0, (el.currentTime || 0) + sec);
  };

  window._tlRate = function (domId, rate) {
    var el = document.getElementById(domId);
    if (el) el.playbackRate = rate;
  };

  function renderScoreHeader() {
    var lessons = getLessons();
    var activeId = localStorage.getItem(ACTIVE_LESSON_KEY) || lessons[0].id;
    var curTotal = getLessonTotal(activeId);
    var badge = document.getElementById('tlTotalScore');
    if (badge) badge.textContent = curTotal + ' / 100 ball';

    var summaryBox = document.getElementById('tlAllScoresList');
    if (summaryBox) {
      summaryBox.innerHTML = lessons.map(function (ls) {
        var tot = getLessonTotal(ls.id);
        var s = getScoresMap()[ls.id] || {};
        return (
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;padding:6px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;">' +
            '<strong>' + ls.title + '</strong>' +
            '<span style="color:#0f766e;font-weight:700;">' +
              '1-m: ' + (s.ex1 || 0) + ' | 2-m: ' + (s.ex2 || 0) + ' | 3-m: ' + (s.ex3 || 0) + ' | 4-m: ' + (s.ex4 || 0) + ' | 5-m: ' + (s.ex5 || 0) +
              ' → <span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:12px;">Jami: ' + tot + '/100</span>' +
            '</span>' +
          '</div>'
        );
      }).join('');
    }
  }

  function renderAudioSlot(lessonId, slotKey, title) {
    var domId = 'aud_' + lessonId + '_' + slotKey;
    return (
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin-bottom:10px;">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">' +
          '<span style="font-size:13px;font-weight:700;color:#0f172a;">🎧 ' + title + '</span>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<span id="badge_' + domId + '" style="font-size:11px;color:#64748b;">MP3 yuklanmagan</span>' +
            '<input type="file" data-lesson-id="' + lessonId + '" data-slot-key="' + slotKey + '" accept="audio/*,.mp3,.wav,.m4a" style="font-size:12px;max-width:190px;" />' +
          '</div>' +
        '</div>' +
        '<div id="wrap_' + domId + '" style="display:none;margin-top:8px;">' +
          '<audio id="' + domId + '" controls style="width:100%;height:36px;"></audio>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' +
            '<button type="button" onclick="window._tlSeek(\'' + domId + '\', -5)" style="padding:4px 9px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">⏪ -5s</button>' +
            '<button type="button" onclick="window._tlRate(\'' + domId + '\', 0.75)" style="padding:4px 9px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">0.75x</button>' +
            '<button type="button" onclick="window._tlRate(\'' + domId + '\', 1)" style="padding:4px 9px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">1.0x</button>' +
            '<button type="button" onclick="window._tlRate(\'' + domId + '\', 1.25)" style="padding:4px 9px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">1.25x</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function hydrateSavedAudios(lessonId, slots) {
    slots.forEach(function (slotKey) {
      var storageKey = lessonId + '__' + slotKey;
      var domId = 'aud_' + lessonId + '_' + slotKey;
      loadAudioBlob(storageKey).then(function (file) {
        if (!file) return;
        var aEl = document.getElementById(domId);
        var wEl = document.getElementById('wrap_' + domId);
        var bEl = document.getElementById('badge_' + domId);
        if (aEl && wEl) {
          aEl.src = URL.createObjectURL(file);
          wEl.style.display = 'block';
          if (bEl) {
            bEl.style.color = '#15803d';
            bEl.textContent = '✓ Saqlangan (' + (file.name || 'audio.mp3') + ')';
          }
        }
      });
    });
  }

  function renderTinglashModule() {
    var main = document.querySelector('main') || document.body;
    Array.from(main.children).forEach(function (ch) {
      if (ch.id !== 'mediaOcrBox' && ch.id !== 'tinglashCustomView') {
        ch.style.display = 'none';
      }
    });

    var view = document.getElementById('tinglashCustomView');
    if (!view) {
      view = document.createElement('div');
      view.id = 'tinglashCustomView';
      view.style.cssText = 'padding:14px 16px;font-family:sans-serif;max-width:920px;margin:0 auto;';
      main.appendChild(view);
    }
    view.style.display = 'block';

    var lessons = getLessons();
    var activeId = localStorage.getItem(ACTIVE_LESSON_KEY) || lessons[0].id;
    var lesson = lessons.find(function (l) { return l.id === activeId; }) || lessons[0];
    localStorage.setItem(ACTIVE_LESSON_KEY, lesson.id);

    var lessonOptions = lessons.map(function (l) {
      return '<option value="' + l.id + '"' + (l.id === lesson.id ? ' selected' : '') + '>' + l.title + ' (' + getLessonTotal(l.id) + '/100)</option>';
    }).join('');

    view.innerHTML =
      '<div style="background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;padding:16px 18px;border-radius:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
          '<div>' +
            '<div style="font-size:12px;opacity:0.9;">Bosqichli Arab Tili · Tinglash</div>' +
            '<h2 style="margin:4px 0 0;font-size:19px;">' + lesson.title + '</h2>' +
          '</div>' +
          '<div style="background:rgba(255,255,255,0.2);padding:8px 14px;border-radius:10px;font-weight:700;font-size:15px;">' +
            'Dars bali: <span id="tlTotalScore">' + getLessonTotal(lesson.id) + ' / 100 ball</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center;">' +
          '<select id="tlLessonSelect" style="padding:7px 10px;border-radius:8px;border:none;font-size:14px;font-weight:600;color:#0f172a;min-width:220px;">' + lessonOptions + '</select>' +
          '<button type="button" id="tlNewLessonBtn" style="background:#f59e0b;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:700;cursor:pointer;font-size:13px;">+ Yangi tinglash darsi</button>' +
          '<button type="button" id="tlToggleScoresBtn" style="background:rgba(255,255,255,0.22);color:#fff;border:1px solid rgba(255,255,255,0.4);padding:7px 12px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">🏆 Barcha ballar</button>' +
        '</div>' +
      '</div>' +

      '<div id="tlScoresPanel" style="display:none;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:12px;margin-bottom:14px;">' +
        '<div style="font-weight:700;color:#166534;margin-bottom:8px;font-size:14px;">🏆 Saqlangan natijalar (100 ballik tizim):</div>' +
        '<div id="tlAllScoresList" style="display:flex;flex-direction:column;gap:6px;"></div>' +
      '</div>' +

      '<div id="tlNewLessonBox" style="display:none;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<h3 style="margin:0 0 8px;font-size:15px;color:#92400e;">➕ Yangi tinglash darsi yaratish</h3>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<input type="text" id="tlNewTitle" placeholder="Masalan: 2-dars: الأُسْرَةُ (Oila)" style="flex:1;min-width:220px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" />' +
          '<button type="button" id="tlCreateLessonSave" style="background:#15803d;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer;">Yaratish</button>' +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">1️⃣ MP3 audioni alohida qo‘shish</h3>' +
          '<button type="button" id="tlToggleMp3Box" style="padding:4px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;font-size:12px;">Yig‘ish / Ochish</button>' +
        '</div>' +
        '<div id="tlMp3BoxBody">' +
          renderAudioSlot(lesson.id, 'main', 'Asosiy dars audiosi (MP3)') +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">2️⃣ Audio matnini alohida qo‘shish</h3>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" id="tlToggleTranscriptView" style="padding:5px 10px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:6px;font-weight:600;cursor:pointer;font-size:12px;">👁 Matnni ko‘rsatish / yashirish</button>' +
            '<button type="button" id="tlEditTranscriptBtn" style="padding:5px 10px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:6px;cursor:pointer;font-size:12px;">✏️ Matn kiritish</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlTranscriptReadBox" style="display:none;padding:12px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:8px;font-size:17px;line-height:1.9;white-space:pre-wrap;direction:auto;">' +
          (lesson.transcript ? lesson.transcript : 'Hali audio matni kiritilmagan. "✏️ Matn kiritish" tugmasini bosib matnni joylashtiring.') +
        '</div>' +
        '<div id="tlTranscriptEditBox" style="display:none;margin-top:8px;">' +
          '<textarea id="tlTranscriptInput" rows="6" placeholder="Audioning arabcha matnini shu yerga yozing yoki joylashtiring..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:16px;line-height:1.7;box-sizing:border-box;direction:auto;">' + (lesson.transcript || '') + '</textarea>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">' +
            '<button type="button" id="tlSaveTranscriptBtn" style="background:#15803d;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">Matnni saqlash</button>' +
            '<button type="button" id="tlHarakatTranscriptBtn" style="background:#0369a1;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">🤖 AI bilan harakat va tarjima qo‘shish</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">3️⃣ Topshiriqlarni alohida qo‘shish</h3>' +
          '<button type="button" id="tlToggleTaskEditor" style="padding:5px 10px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:6px;cursor:pointer;font-size:12px;">➕ Topshiriq qo‘shish (JPG / Matn)</button>' +
        '</div>' +
        '<div id="tlTaskEditorBox" style="display:none;margin-top:10px;padding-top:10px;border-top:1px dashed #cbd5e1;">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">' +
            '<span style="font-size:13px;color:#475569;">Kitob sahifasi rasmidan (JPG) ko‘chirish:</span>' +
            '<input type="file" id="tlTaskImgFile" accept="image/*" style="font-size:12px;" />' +
            '<button type="button" id="tlExtractTaskImgBtn" style="background:#0369a1;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">Rasmdan topshiriq olish</button>' +
          '</div>' +
          '<textarea id="tlCustomTasksInput" rows="5" placeholder="Topshiriq savollarini shu yerga yozing..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:15px;line-height:1.7;box-sizing:border-box;direction:auto;">' + (lesson.customTasksText || '') + '</textarea>' +
          '<button type="button" id="tlSaveCustomTasksBtn" style="margin-top:8px;background:#15803d;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">Topshiriqlarni saqlash</button>' +
        '</div>' +
      '</div>' +

      '<div id="tlLessonContentArea"></div>';

    var contentArea = view.querySelector('#tlLessonContentArea');
    if (lesson.id === 'lesson_a1_01') {
      renderStructuredLesson1(contentArea, lesson);
    } else {
      renderCustomLessonArea(contentArea, lesson);
    }

    renderScoreHeader();
    hydrateSavedAudios(lesson.id, ['main', 'A1.01.01', 'A1.01.02', 'A1.01.03', 'A1.01.05']);

    view.querySelector('#tlLessonSelect').onchange = function (e) {
      localStorage.setItem(ACTIVE_LESSON_KEY, e.target.value);
      renderTinglashModule();
    };

    view.querySelector('#tlNewLessonBtn').onclick = function () {
      var b = view.querySelector('#tlNewLessonBox');
      b.style.display = b.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlCreateLessonSave').onclick = function () {
      var title = (view.querySelector('#tlNewTitle').value || '').trim();
      if (!title) return;
      var newId = 'lesson_' + Date.now();
      var list = getLessons();
      list.push({
        id: newId,
        book: 'Bosqichli Arab Tili · Tinglash',
        level: 'A1',
        title: title,
        transcript: '',
        customTasksText: ''
      });
      saveLessons(list);
      localStorage.setItem(ACTIVE_LESSON_KEY, newId);
      renderTinglashModule();
    };

    view.querySelector('#tlToggleScoresBtn').onclick = function () {
      var p = view.querySelector('#tlScoresPanel');
      p.style.display = p.style.display === 'none' ? 'block' : 'none';
      renderScoreHeader();
    };

    view.querySelector('#tlToggleMp3Box').onclick = function () {
      var b = view.querySelector('#tlMp3BoxBody');
      b.style.display = b.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlToggleTranscriptView').onclick = function () {
      var r = view.querySelector('#tlTranscriptReadBox');
      r.style.display = r.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlEditTranscriptBtn').onclick = function () {
      var ed = view.querySelector('#tlTranscriptEditBox');
      ed.style.display = ed.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlSaveTranscriptBtn').onclick = function () {
      var txt = view.querySelector('#tlTranscriptInput').value || '';
      var list = getLessons();
      var idx = list.findIndex(function (x) { return x.id === lesson.id; });
      if (idx !== -1) {
        list[idx].transcript = txt;
        saveLessons(list);
      }
      view.querySelector('#tlTranscriptReadBox').textContent = txt || 'Matn bo‘sh.';
      view.querySelector('#tlTranscriptEditBox').style.display = 'none';
      alert('Audio matni saqlandi!');
    };

    view.querySelector('#tlHarakatTranscriptBtn').onclick = async function () {
      var inp = view.querySelector('#tlTranscriptInput');
      var raw = (inp.value || '').trim();
      if (!raw) { alert('Avval matn kiriting.'); return; }
      try {
        var res = await window.askAI('Quyidagi arabcha audio matniga to‘liq harakat (tashkil) qo‘y va pastidan o‘zbekcha tarjimasini yoz:\n\n' + raw);
        inp.value = res;
      } catch (e) {
        alert('Xato: ' + e.message);
      }
    };

    view.querySelector('#tlToggleTaskEditor').onclick = function () {
      var b = view.querySelector('#tlTaskEditorBox');
      b.style.display = b.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlExtractTaskImgBtn').onclick = async function () {
      var fInp = view.querySelector('#tlTaskImgFile');
      if (!fInp.files || !fInp.files[0]) { alert('Avval topshiriq rasmini tanlang.'); return; }
      try {
        var res = await window.processMediaWithAI(fInp.files[0]);
        view.querySelector('#tlCustomTasksInput').value = res;
      } catch (e) {
        alert('Xato: ' + e.message);
      }
    };

    view.querySelector('#tlSaveCustomTasksBtn').onclick = function () {
      var txt = view.querySelector('#tlCustomTasksInput').value || '';
      var list = getLessons();
      var idx = list.findIndex(function (x) { return x.id === lesson.id; });
      if (idx !== -1) {
        list[idx].customTasksText = txt;
        saveLessons(list);
      }
      renderTinglashModule();
      alert('Topshiriqlar saqlandi!');
    };

    view.querySelectorAll('input[data-slot-key]').forEach(function (inp) {
      inp.onchange = function () {
        var lId = inp.getAttribute('data-lesson-id');
        var sKey = inp.getAttribute('data-slot-key');
        var file = inp.files && inp.files[0];
        if (!file) return;
        saveAudioBlob(lId + '__' + sKey, file).then(function () {
          var domId = 'aud_' + lId + '_' + sKey;
          var aEl = document.getElementById(domId);
          var wEl = document.getElementById('wrap_' + domId);
          var bEl = document.getElementById('badge_' + domId);
          if (aEl && wEl) {
            aEl.src = URL.createObjectURL(file);
            wEl.style.display = 'block';
            if (bEl) {
              bEl.style.color = '#15803d';
              bEl.textContent = '✓ Saqlandi (' + file.name + ')';
            }
          }
        });
      };
    });
  }

  function renderCustomLessonArea(container, lesson) {
    container.innerHTML =
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<h3 style="margin:0 0 8px;font-size:16px;color:#0f172a;">📋 Dars topshiriqlari</h3>' +
        '<div style="padding:12px;background:#f8fafc;border-radius:8px;font-size:16px;line-height:1.8;white-space:pre-wrap;direction:auto;margin-bottom:12px;">' +
          (lesson.customTasksText || 'Hali topshiriq qo‘shilmagan. Yuqoridagi "3️⃣ Topshiriqlarni alohida qo‘shish" tugmasini bosing.') +
        '</div>' +
        '<textarea id="tlCustomAnsInput" rows="5" placeholder="Javoblaringizni va diktant matningizni shu yerga yozing..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:16px;line-height:1.7;box-sizing:border-box;direction:auto;"></textarea>' +
        '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          '<button type="button" id="tlGradeCustomLesson" style="background:#15803d;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:600;cursor:pointer;">🤖 AI bilan tekshirish va ballni saqlash</button>' +
          '<span style="font-size:13px;font-weight:700;color:#0f766e;">Saqlangan ball: ' + getLessonTotal(lesson.id) + '/100</span>' +
        '</div>' +
        '<div id="tlCustomGradeOut" style="display:none;margin-top:10px;padding:10px;background:#f0fdf4;border-radius:8px;font-size:14px;line-height:1.7;white-space:pre-wrap;"></div>' +
      '</div>';

    container.querySelector('#tlGradeCustomLesson').onclick = async function () {
      var ans = (container.querySelector('#tlCustomAnsInput').value || '').trim();
      if (!ans) { alert('Avval javoblaringizni yozing.'); return; }
      var out = container.querySelector('#tlCustomGradeOut');
      out.style.display = 'block';
      out.textContent = 'AI tekshirmoqda...';
      try {
        var latestLesson = getLessons().find(function (x) { return x.id === lesson.id; }) || lesson;
        var prompt =
          'Arab tili tinglash darsi javoblarini 100 ballik tizimda bahola.\n' +
          (latestLesson.transcript ? 'Asl audio matni:\n' + latestLesson.transcript + '\n\n' : '') +
          (latestLesson.customTasksText ? 'Topshiriqlar:\n' + latestLesson.customTasksText + '\n\n' : '') +
          'Talabaning javoblari:\n' + ans +
          '\n\nO‘zbek tilida qisqa tahlil ber va birinchi qatorda albatta "BALL: X/100" deb yoz.';
        var reply = await window.askAI(prompt);
        out.textContent = reply;
        var m = reply.match(/BALL:\s*(\d+)/i);
        if (m) {
          var total100 = Math.min(100, parseInt(m[1], 10) || 0);
          var perPart = Math.round(total100 / 5);
          ['ex1', 'ex2', 'ex3', 'ex4', 'ex5'].forEach(function (k, idx) {
            saveLessonScore(lesson.id, k, idx === 4 ? total100 - perPart * 4 : perPart);
          });
        }
      } catch (e) {
        out.textContent = 'Xato: ' + e.message;
      }
    };
  }

  function renderStructuredLesson1(container, lesson) {
    var savedScores = getScoresMap()[lesson.id] || {};

    var vocabHtml = lesson.vocab.map(function (v) {
      return (
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;text-align:center;">' +
          '<div dir="rtl" style="font-size:19px;font-weight:700;color:#0f172a;margin-bottom:4px;">' + v.ar + '</div>' +
          '<div style="font-size:12px;color:#475569;margin-bottom:6px;">' + v.uz + '</div>' +
          '<button type="button" class="tl-speak-btn" data-ar="' + v.ar + '" style="font-size:11px;padding:3px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;">🔊 Tinglash</button>' +
        '</div>'
      );
    }).join('');

    var ex1Html = lesson.ex1.map(function (item) {
      return (
        '<div dir="rtl" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:18px;">' +
          '<span style="font-weight:700;color:#15803d;">' + item.id + '.</span>' +
          '<span>' + item.before + '</span>' +
          '<input type="text" id="tlEx1_' + item.id + '" dir="rtl" placeholder="..." style="padding:5px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:17px;width:170px;text-align:center;" />' +
          '<span>' + item.after + '</span>' +
        '</div>'
      );
    }).join('');

    var ex2Html = lesson.ex2.map(function (item) {
      var opts = ['A', 'B', 'C'].map(function (k) {
        return (
          '<label dir="rtl" style="display:flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid #e2e8f0;border-radius:8px;cursor:pointer;background:#fff;font-size:16px;">' +
            '<input type="radio" name="tlEx2_' + item.id + '" value="' + k + '" />' +
            '<strong>' + k + ')</strong> <span>' + item.opts[k] + '</span>' +
          '</label>'
        );
      }).join('');
      return (
        '<div style="padding:10px 0;border-bottom:1px solid #f1f5f9;">' +
          '<div dir="rtl" style="font-size:18px;font-weight:700;margin-bottom:8px;">' + item.id + ') ' + item.q + '</div>' +
          '<div dir="rtl" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">' + opts + '</div>' +
        '</div>'
      );
    }).join('');

    var ex3Html = lesson.ex3.map(function (item) {
      return (
        '<div dir="rtl" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #f1f5f9;">' +
          '<div style="font-size:17px;"><strong style="color:#15803d;">' + item.id + '.</strong> ' + item.text + '</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<label style="padding:5px 10px;border:1px solid #bbf7d0;background:#f0fdf4;border-radius:8px;cursor:pointer;font-size:14px;"><input type="radio" name="tlEx3_' + item.id + '" value="true" /> صَحِيحٌ</label>' +
            '<label style="padding:5px 10px;border:1px solid #fecaca;background:#fef2f2;border-radius:8px;cursor:pointer;font-size:14px;"><input type="radio" name="tlEx3_' + item.id + '" value="false" /> خَطَأٌ</label>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var bankHtml = lesson.ex4Bank.map(function (w) {
      return '<button type="button" class="tl-bank-word" data-word="' + w + '" style="padding:6px 14px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:20px;font-size:17px;font-weight:700;cursor:pointer;">' + w + '</button>';
    }).join('');

    var ex4Html = lesson.ex4.map(function (item) {
      return (
        '<div dir="rtl" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:18px;">' +
          '<span style="font-weight:700;color:#15803d;">' + item.id + '.</span>' +
          '<span>' + item.before + '</span>' +
          '<input type="text" id="tlEx4_' + item.id + '" class="tl-ex4-inp" dir="rtl" placeholder="..." style="padding:5px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:17px;width:140px;text-align:center;" />' +
          '<span>' + item.after + '</span>' +
          '<span id="tlEx4Mark_' + item.id + '" style="font-size:14px;font-weight:700;"></span>' +
        '</div>'
      );
    }).join('');

    container.innerHTML =
      (lesson.customTasksText ? (
        '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
          '<h3 style="margin:0 0 8px;font-size:15px;color:#0f172a;">📌 Qo‘shimcha kiritilgan topshiriqlar</h3>' +
          '<div style="white-space:pre-wrap;direction:auto;font-size:15px;line-height:1.7;">' + lesson.customTasksText + '</div>' +
        '</div>'
      ) : '') +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<h3 style="margin:0;font-size:16px;color:#0f172a;">📖 مُفْرَدَاتُ الدَّرْسِ — Dars lug‘ati</h3>' +
          '<button type="button" id="tlToggleVocab" style="padding:5px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;cursor:pointer;font-size:12px;">Yashirish / Ko‘rsatish</button>' +
        '</div>' +
        '<div id="tlVocabGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px;">' + vocabHtml + '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">1-mashq (A1.01.01) • أَكْمِلِ الْفَرَاغَاتِ</h3>' +
          '<span style="font-size:12px;font-weight:700;color:#15803d;">Ball: ' + (savedScores.ex1 || 0) + '/20</span>' +
        '</div>' +
        renderAudioSlot(lesson.id, 'A1.01.01', 'A1.01.01 MP3 (Yusuf)') +
        ex1Html +
        '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;">' +
          '<button type="button" id="tlCheckEx1" style="background:#15803d;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer;">Tekshirish va saqlash</button>' +
          '<span id="tlResEx1" style="font-size:13px;font-weight:600;"></span>' +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">2-mashq (A1.01.02) • اِخْتَرِ الإِجَابَةَ الصَّحِيحَةَ</h3>' +
          '<span style="font-size:12px;font-weight:700;color:#15803d;">Ball: ' + (savedScores.ex2 || 0) + '/20</span>' +
        '</div>' +
        renderAudioSlot(lesson.id, 'A1.01.02', 'A1.01.02 MP3 (Samir)') +
        ex2Html +
        '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;">' +
          '<button type="button" id="tlCheckEx2" style="background:#15803d;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer;">Tekshirish va saqlash</button>' +
          '<span id="tlResEx2" style="font-size:13px;font-weight:600;"></span>' +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">3-mashq (A1.01.03) • صَحِيحٌ أَمْ خَطَأٌ؟</h3>' +
          '<span style="font-size:12px;font-weight:700;color:#15803d;">Ball: ' + (savedScores.ex3 || 0) + '/20</span>' +
        '</div>' +
        renderAudioSlot(lesson.id, 'A1.01.03', 'A1.01.03 MP3 (Nodir)') +
        ex3Html +
        '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;">' +
          '<button type="button" id="tlCheckEx3" style="background:#15803d;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer;">Tekshirish va saqlash</button>' +
          '<span id="tlResEx3" style="font-size:13px;font-weight:600;"></span>' +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">4-mashq (A1.01.04) • الثَّرْوَةُ اللُّغَوِيَّةُ</h3>' +
          '<span style="font-size:12px;font-weight:700;color:#15803d;">Ball: ' + (savedScores.ex4 || 0) + '/20</span>' +
        '</div>' +
        '<div dir="rtl" style="display:flex;flex-wrap:wrap;gap:8px;padding:10px;background:#f8fafc;border-radius:10px;margin-bottom:10px;">' + bankHtml + '</div>' +
        ex4Html +
        '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;">' +
          '<button type="button" id="tlCheckEx4" style="background:#15803d;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer;">Tekshirish va saqlash</button>' +
          '<span id="tlResEx4" style="font-size:13px;font-weight:600;"></span>' +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:20px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">5-mashq (A1.01.05) • اِسْتَمِعْ وَ اكْتُبْ (Diktant)</h3>' +
          '<span style="font-size:12px;font-weight:700;color:#15803d;">Ball: ' + (savedScores.ex5 || 0) + '/20</span>' +
        '</div>' +
        renderAudioSlot(lesson.id, 'A1.01.05', 'A1.01.05 MP3 (Diktant)') +
        '<textarea id="tlEx5Text" dir="rtl" rows="4" placeholder="Audioni tinglab, eshitgan arabcha matningizni shu yerga yozing..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:10px;font-size:19px;line-height:1.8;box-sizing:border-box;"></textarea>' +
        '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          '<button type="button" id="tlCheckEx5" style="background:#15803d;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer;">Diktantni tekshirish va saqlash</button>' +
          '<span id="tlResEx5" style="font-size:13px;font-weight:600;"></span>' +
        '</div>' +
        '<div id="tlEx5Feedback" style="display:none;margin-top:8px;padding:10px;background:#f8fafc;border-radius:8px;font-size:14px;line-height:1.7;white-space:pre-wrap;"></div>' +
      '</div>';

    container.querySelectorAll('.tl-speak-btn').forEach(function (btn) {
      btn.onclick = function () { speakArabic(btn.getAttribute('data-ar')); };
    });

    container.querySelector('#tlToggleVocab').onclick = function () {
      var g = container.querySelector('#tlVocabGrid');
      g.style.display = g.style.display === 'none' ? 'grid' : 'none';
    };

    container.querySelectorAll('.tl-bank-word').forEach(function (btn) {
      btn.onclick = function () {
        var word = btn.getAttribute('data-word');
        var inps = Array.from(container.querySelectorAll('.tl-ex4-inp'));
        var empty = inps.find(function (i) { return !i.value.trim(); });
        if (empty) empty.value = word;
      };
    });

    container.querySelector('#tlCheckEx4').onclick = function () {
      var correct = 0;
      lesson.ex4.forEach(function (item) {
        var val = (document.getElementById('tlEx4_' + item.id).value || '').trim();
        var mark = document.getElementById('tlEx4Mark_' + item.id);
        var cleanVal = val.replace(/[\u064B-\u065F]/g, '');
        var cleanAns = item.ans.replace(/[\u064B-\u065F]/g, '');
        if (cleanVal === cleanAns) {
          correct++;
          mark.style.color = '#15803d';
          mark.textContent = '✓ To‘g‘ri';
        } else {
          mark.style.color = '#b91c1c';
          mark.textContent = '✗ To‘g‘risi: ' + item.ans;
        }
      });
      var pts = correct * 4;
      saveLessonScore(lesson.id, 'ex4', pts);
      document.getElementById('tlResEx4').textContent = 'Saqlandi: ' + correct + '/5 (' + pts + ' ball)';
    };

    async function gradeWithTranscriptOrAI(slotKey, userSummary, resElId, partKey, feedbackElId) {
      var resEl = document.getElementById(resElId);
      resEl.style.color = '#0369a1';
      resEl.textContent = 'Tekshirilmoqda...';
      try {
        var latestLesson = getLessons().find(function (x) { return x.id === lesson.id; }) || lesson;
        var transcript = latestLesson.transcript || '';
        if (!transcript) {
          var savedBlob = await loadAudioBlob(lesson.id + '__' + slotKey);
          if (savedBlob && window.processMediaWithAI) {
            transcript = await window.processMediaWithAI(savedBlob);
          }
        }
        var prompt =
          'Arab tili A1 tinglash mashqini bahola. Maksimal ball: 20.\n' +
          (transcript ? 'Asl audio matni:\n' + transcript + '\n\n' : 'Eslatma: Audio matni hali kiritilmagan, gaplarning mantiqiy va grammatik to‘g‘riligiga qarab bahola.\n\n') +
          'Talabaning javoblari:\n' + userSummary +
          '\n\nJavobni o‘zbek tilida qisqa ber va birinchi qatorda albatta "BALL: X/20" formatida ball yoz.';
        var reply = await window.askAI(prompt);
        var m = reply.match(/BALL:\s*(\d+)/i);
        if (m) {
          var pts = Math.min(20, parseInt(m[1], 10) || 0);
          saveLessonScore(lesson.id, partKey, pts);
        }
        resEl.style.color = '#15803d';
        resEl.textContent = reply.split('\n')[0] + ' (Saqlandi)';
        if (feedbackElId) {
          var fb = document.getElementById(feedbackElId);
          fb.style.display = 'block';
          fb.textContent = reply;
        } else {
          alert(reply);
        }
      } catch (e) {
        resEl.style.color = '#b91c1c';
        resEl.textContent = 'Xato: ' + e.message;
      }
    }

    container.querySelector('#tlCheckEx1').onclick = function () {
      var lines = lesson.ex1.map(function (it) {
        return it.id + '. ' + it.before + ' [' + (document.getElementById('tlEx1_' + it.id).value || 'bo‘sh') + '] ' + it.after;
      }).join('\n');
      gradeWithTranscriptOrAI('A1.01.01', lines, 'tlResEx1', 'ex1');
    };

    container.querySelector('#tlCheckEx2').onclick = function () {
      var lines = lesson.ex2.map(function (it) {
        var sel = container.querySelector('input[name="tlEx2_' + it.id + '"]:checked');
        return it.id + '. ' + it.q + ' -> Tanlangan: ' + (sel ? sel.value + ') ' + it.opts[sel.value] : 'tanlanmagan');
      }).join('\n');
      gradeWithTranscriptOrAI('A1.01.02', lines, 'tlResEx2', 'ex2');
    };

    container.querySelector('#tlCheckEx3').onclick = function () {
      var lines = lesson.ex3.map(function (it) {
        var sel = container.querySelector('input[name="tlEx3_' + it.id + '"]:checked');
        return it.id + '. ' + it.text + ' -> Javob: ' + (sel ? (sel.value === 'true' ? 'صحيح' : 'خطأ') : 'tanlanmagan');
      }).join('\n');
      gradeWithTranscriptOrAI('A1.01.03', lines, 'tlResEx3', 'ex3');
    };

    container.querySelector('#tlCheckEx5').onclick = function () {
      var txt = (document.getElementById('tlEx5Text').value || '').trim();
      if (!txt) { alert('Avval diktant matnini yozing.'); return; }
      gradeWithTranscriptOrAI('A1.01.05', 'Talaba yozgan diktant:\n' + txt, 'tlResEx5', 'ex5', 'tlEx5Feedback');
    };
  }

  function hideTinglash() {
    var view = document.getElementById('tinglashCustomView');
    if (view) view.style.display = 'none';
    var main = document.querySelector('main') || document.body;
    Array.from(main.children).forEach(function (ch) {
      if (ch.id !== 'tinglashCustomView') {
        ch.style.display = '';
      }
    });
  }

  window.renderTinglashModule = renderTinglashModule;

  setInterval(function () {
    var bodyText = document.body ? document.body.innerText : '';
    var isPlaceholderVisible = bodyText.indexOf("Keyingi qadamda bu bo'limni ishga tushiramiz") !== -1 ||
                               bodyText.indexOf('Keyingi qadamda bu bo‘limni ishga tushiramiz') !== -1;
    var view = document.getElementById('tinglashCustomView');
    if (isPlaceholderVisible && (!view || view.style.display === 'none')) {
      renderTinglashModule();
    }
  }, 400);

  document.addEventListener('click', function (e) {
    var item = e.target.closest('button, a, li, div');
    if (!item) return;
    var txt = (item.textContent || '').trim();
    if (/4\.\s*Tinglash/i.test(txt)) {
      setTimeout(renderTinglashModule, 60);
    } else if (/(1\.\s*Lug|2\.\s*Tarjima|3\.\s*Mashq|5\.\s*Gapirish|6\.\s*Kitaba|7\.\s*Grammatika|Sozlamalar)/i.test(txt)) {
      hideTinglash();
    }
  }, true);
})();
