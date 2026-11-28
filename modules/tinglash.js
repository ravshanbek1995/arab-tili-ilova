(function () {
  var LESSONS_KEY = 'arab_tl_lessons_v4';
  var SCORES_KEY = 'arab_tl_scores_v4';
  var ACTIVE_KEY = 'arab_tl_active_v4';
  var DB_NAME = 'ArabTiliAudioV4';
  var STORE_NAME = 'audios';

  function openAudioDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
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

  function getLessons() {
    try {
      var arr = JSON.parse(localStorage.getItem(LESSONS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveLessons(list) {
    localStorage.setItem(LESSONS_KEY, JSON.stringify(list));
  }

  function getScoresMap() {
    try { return JSON.parse(localStorage.getItem(SCORES_KEY) || '{}'); }
    catch (e) { return {}; }
  }

  function saveExerciseScore(lessonId, exIndex, earned, maxPts) {
    var map = getScoresMap();
    if (!map[lessonId]) map[lessonId] = { parts: {}, updatedAt: '' };
    map[lessonId].parts[exIndex] = { earned: Number(earned) || 0, max: Number(maxPts) || 20 };
    map[lessonId].updatedAt = new Date().toLocaleDateString('uz-UZ');
    localStorage.setItem(SCORES_KEY, JSON.stringify(map));
    updateScoreUI(lessonId);
  }

  function getLessonScoreSummary(lessonId) {
    var rec = getScoresMap()[lessonId];
    if (!rec || !rec.parts) return { earned: 0, max: 100 };
    var earned = 0, max = 0;
    Object.keys(rec.parts).forEach(function (k) {
      earned += rec.parts[k].earned || 0;
      max += rec.parts[k].max || 0;
    });
    return { earned: earned, max: max || 100 };
  }

  function speakArabic(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.split('—')[0].split('-')[0].trim());
      u.lang = 'ar-SA';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  window._tlSkSeek = function (id, s) {
    var el = document.getElementById(id);
    if (el) el.currentTime = Math.max(0, (el.currentTime || 0) + s);
  };

  window._tlSkRate = function (id, r) {
    var el = document.getElementById(id);
    if (el) el.playbackRate = r;
  };

  function updateScoreUI(activeId) {
    var sum = getLessonScoreSummary(activeId);
    var badge = document.getElementById('tlSkTotalBadge');
    if (badge) badge.textContent = sum.earned + ' / ' + sum.max + ' ball';
    var box = document.getElementById('tlSkScoresTable');
    if (!box) return;
    var lessons = getLessons();
    if (!lessons.length) {
      box.innerHTML = '<div style="font-size:13px;color:#64748b;">Hali dars yaratilmagan.</div>';
      return;
    }
    box.innerHTML = lessons.map(function (ls) {
      var s = getLessonScoreSummary(ls.id);
      var rec = getScoresMap()[ls.id];
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;">' +
        '<strong>' + ls.title + '</strong>' +
        '<span style="color:#166534;font-weight:700;">' + (rec && rec.updatedAt ? rec.updatedAt + ' • ' : '') + s.earned + ' / ' + s.max + ' ball</span>' +
      '</div>';
    }).join('');
  }

  function extractJsonBlock(raw) {
    var c = (raw || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var a = c.indexOf('{'), b = c.indexOf('[');
    var s = (a !== -1 && (b === -1 || a < b)) ? a : b;
    var e = (s === a) ? c.lastIndexOf('}') : c.lastIndexOf(']');
    if (s !== -1 && e > s) c = c.substring(s, e + 1);
    return JSON.parse(c);
  }

  function renderTinglashSkeleton() {
    var main = document.querySelector('main') || document.body;
    Array.from(main.children).forEach(function (ch) {
      if (ch.id !== 'mediaOcrBox' && ch.id !== 'tinglashCustomView') ch.style.display = 'none';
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
    var activeId = localStorage.getItem(ACTIVE_KEY);
    var lesson = lessons.find(function (l) { return l.id === activeId; }) || lessons[0] || null;
    if (lesson) localStorage.setItem(ACTIVE_KEY, lesson.id);

    var opts = lessons.length
      ? lessons.map(function (l) {
          var s = getLessonScoreSummary(l.id);
          return '<option value="' + l.id + '"' + (lesson && l.id === lesson.id ? ' selected' : '') + '>' + l.title + ' (' + s.earned + '/' + s.max + ')</option>';
        }).join('')
      : '<option value="">— Hali dars yaratilmagan —</option>';

    var sum = lesson ? getLessonScoreSummary(lesson.id) : { earned: 0, max: 100 };

    view.innerHTML =
      '<div style="background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;padding:16px 18px;border-radius:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
          '<div><div style="font-size:12px;opacity:0.9;">Tinglash bo‘limi • AI Avto-konstruktor</div>' +
          '<h2 style="margin:4px 0 0;font-size:19px;">' + (lesson ? lesson.title : 'Yangi dars yarating') + '</h2></div>' +
          '<div style="background:rgba(255,255,255,0.2);padding:8px 14px;border-radius:10px;font-weight:700;font-size:15px;">' +
            'Ball: <span id="tlSkTotalBadge">' + sum.earned + ' / ' + sum.max + ' ball</span></div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center;">' +
          '<select id="tlSkLessonSelect" style="padding:7px 10px;border-radius:8px;border:none;font-size:14px;font-weight:600;color:#0f172a;min-width:210px;">' + opts + '</select>' +
          '<button type="button" id="tlSkNewLessonBtn" style="background:#f59e0b;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:700;cursor:pointer;font-size:13px;">+ Yangi dars</button>' +
          '<button type="button" id="tlSkScoresBtn" style="background:rgba(255,255,255,0.22);color:#fff;border:1px solid rgba(255,255,255,0.4);padding:7px 12px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">🏆 Saqlangan ballar</button>' +
          (lesson ? '<button type="button" id="tlSkDeleteLessonBtn" style="background:rgba(220,38,38,0.85);color:#fff;border:none;padding:7px 10px;border-radius:8px;font-size:12px;cursor:pointer;">🗑 O‘chirish</button>' : '') +
        '</div>' +
      '</div>' +

      '<div id="tlSkScoresPanel" style="display:none;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:12px;margin-bottom:14px;">' +
        '<div style="font-weight:700;color:#166534;margin-bottom:8px;font-size:14px;">🏆 Barcha darslar bo‘yicha saqlangan natijalar:</div>' +
        '<div id="tlSkScoresTable" style="display:flex;flex-direction:column;gap:6px;"></div>' +
      '</div>' +

      '<div id="tlSkNewBox" style="display:' + (lesson ? 'none' : 'block') + ';background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<h3 style="margin:0 0 8px;font-size:15px;color:#92400e;">➕ Yangi tinglash darsi yaratish</h3>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<input type="text" id="tlSkNewTitleInput" placeholder="Dars nomi (masalan: 1-dars: التَّعَارُفُ)" style="flex:1;min-width:220px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;" />' +
          '<button type="button" id="tlSkCreateSaveBtn" style="background:#15803d;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:600;cursor:pointer;">Yaratish</button>' +
        '</div>' +
      '</div>' +

      (lesson ? renderWorkspace(lesson) : '');

    bindEvents(view, lesson);
    updateScoreUI(lesson ? lesson.id : '');
  }

  function renderWorkspace(lesson) {
    var vocab = Array.isArray(lesson.vocab) ? lesson.vocab : [];
    var exs = Array.isArray(lesson.exercises) ? lesson.exercises : [];
    var saved = getScoresMap()[lesson.id] || { parts: {} };

    var vocabHtml = vocab.length
      ? vocab.map(function (v) {
          return '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;text-align:center;">' +
            '<div dir="rtl" style="font-size:19px;font-weight:700;color:#0f172a;margin-bottom:4px;">' + v.ar + '</div>' +
            '<div style="font-size:12px;color:#475569;margin-bottom:6px;">' + (v.uz || '') + '</div>' +
            '<button type="button" class="tl-sk-speak" data-ar="' + v.ar + '" style="font-size:11px;padding:3px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;">🔊 Tinglash</button>' +
          '</div>';
        }).join('')
      : '<div style="grid-column:1/-1;font-size:13px;color:#64748b;">Lug‘at sahifasi rasmini (JPG) tanlang — AI so‘zlarni o‘zi kartochka qilib joylaydi.</div>';

    var exHtml = exs.length
      ? exs.map(function (ex, i) {
          var pts = saved.parts[i] ? saved.parts[i].earned : 0;
          return renderExerciseCard(ex, i, pts, ex.points || 20);
        }).join('')
      : '<div style="background:#fff;border:1px dashed #cbd5e1;border-radius:12px;padding:16px;text-align:center;color:#64748b;font-size:14px;">Mashq sahifalari rasmlarini (JPG) tanlang — AI ularni o‘zi interaktiv topshiriq qilib joylaydi.</div>';

    return (
      // 1. LUG'AT (JPG TANLASH BILANOQ AVTO-JOYLASHTIRISH)
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">1️⃣ Lug‘at (' + vocab.length + ' ta so‘z) — JPG rasmdan avto-yuklash</h3>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
            '<label style="background:#0284c7;color:#fff;padding:6px 12px;border-radius:8px;font-weight:600;cursor:pointer;font-size:12px;">' +
              '📷 Lug‘at JPG tanlash<input type="file" id="tlSkVocabAutoImg" accept="image/*" multiple style="display:none;" />' +
            '</label>' +
            (vocab.length ? '<button type="button" id="tlSkClearVocabBtn" style="padding:5px 9px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:6px;cursor:pointer;font-size:11px;">Tozalash</button>' : '') +
            '<button type="button" id="tlSkToggleVocabView" style="padding:5px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;font-size:11px;">Yashirish</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkVocabStatus" style="font-size:12px;color:#0369a1;margin-bottom:8px;"></div>' +
        '<div id="tlSkVocabGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px;">' + vocabHtml + '</div>' +
      '</div>' +

      // 2. MP3 AUDIO
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">2️⃣ MP3 audio yuklash</h3>' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<span id="tlSkAudioBadge" style="font-size:12px;color:#64748b;">MP3 yuklanmagan</span>' +
            '<label style="background:#0f766e;color:#fff;padding:6px 12px;border-radius:8px;font-weight:600;cursor:pointer;font-size:12px;">' +
              '🎧 MP3 tanlash<input type="file" id="tlSkAudioFile" accept="audio/*,.mp3,.wav,.m4a" style="display:none;" />' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkAudioPlayerWrap" style="display:none;margin-top:10px;">' +
          '<audio id="tlSkMainAudio" controls style="width:100%;height:38px;"></audio>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' +
            '<button type="button" onclick="window._tlSkSeek(\'tlSkMainAudio\',-5)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">⏪ -5s</button>' +
            '<button type="button" onclick="window._tlSkRate(\'tlSkMainAudio\',0.75)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">0.75x</button>' +
            '<button type="button" onclick="window._tlSkRate(\'tlSkMainAudio\',1)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">1.0x</button>' +
            '<button type="button" onclick="window._tlSkRate(\'tlSkMainAudio\',1.25)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">1.25x</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // 3. AUDIO MATNI (QO'LDA KIRITILADIGAN HOLATDA)
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">3️⃣ Audio matni (Qo‘lda kiritish va tekshirish)</h3>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" id="tlSkToggleTransView" style="padding:5px 10px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:6px;font-weight:600;cursor:pointer;font-size:12px;">👁 Ko‘rsatish / Yashirish</button>' +
            '<button type="button" id="tlSkToggleTransEdit" style="padding:5px 10px;border:none;border-radius:6px;background:#475569;color:#fff;font-weight:600;cursor:pointer;font-size:12px;">✏️ Matn kiritish</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkTransRead" style="display:none;margin-top:10px;padding:12px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:8px;font-size:17px;line-height:1.9;white-space:pre-wrap;direction:auto;">' +
          (lesson.transcript || 'Hali audio matni kiritilmagan.') +
        '</div>' +
        '<div id="tlSkTransEditor" style="display:none;margin-top:10px;">' +
          '<textarea id="tlSkTransInput" rows="5" placeholder="Audioning tayyor matnini shu yerga joylashtiring..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:16px;box-sizing:border-box;direction:auto;">' + (lesson.transcript || '') + '</textarea>' +
          '<button type="button" id="tlSkSaveTransBtn" style="margin-top:6px;background:#15803d;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;">Matnni saqlash</button>' +
        '</div>' +
      '</div>' +

      // 4. MASHQLAR (JPG RASMLARNI TANLASH BILANOQ AI O'ZI O'QIB SKELETGA JOYLAYDI)
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">4️⃣ Mashqlar (' + exs.length + ' ta) — JPG rasmlardan avto-yasash</h3>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
            '<label style="background:#15803d;color:#fff;padding:6px 12px;border-radius:8px;font-weight:600;cursor:pointer;font-size:12px;">' +
              '📷 Mashq JPG tanlash (1 yoki ko‘p)<input type="file" id="tlSkExAutoImg" accept="image/*" multiple style="display:none;" />' +
            '</label>' +
            '<button type="button" id="tlSkAddDictationBtn" style="background:#475569;color:#fff;border:none;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">✍️ + Diktant</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkExBuildStatus" style="margin-top:6px;font-size:12px;font-weight:600;color:#0369a1;"></div>' +
      '</div>' +

      '<div id="tlSkExercisesContainer">' + exHtml + '</div>'
    );
  }

  function renderExerciseCard(ex, idx, pts, maxPts) {
    var body = '';
    var items = Array.isArray(ex.items) ? ex.items : [];
    if (ex.type === 'choice') {
      body = items.map(function (it, q) {
        var o = it.opts || {};
        return '<div style="padding:8px 0;border-bottom:1px solid #f1f5f9;">' +
          '<div dir="rtl" style="font-size:17px;font-weight:700;margin-bottom:6px;">' + (q + 1) + ') ' + (it.q || '') + '</div>' +
          '<div dir="rtl" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;">' +
            Object.keys(o).map(function (k) {
              return '<label dir="rtl" style="display:flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;font-size:16px;">' +
                '<input type="radio" name="sk_ch_' + idx + '_' + q + '" value="' + k + '" /><strong>' + k + ')</strong> <span>' + o[k] + '</span></label>';
            }).join('') +
          '</div></div>';
      }).join('');
    } else if (ex.type === 'tf') {
      body = items.map(function (it, q) {
        return '<div dir="rtl" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9;">' +
          '<div style="font-size:17px;"><strong>' + (q + 1) + '.</strong> ' + (it.text || it.q || '') + '</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<label style="padding:4px 10px;border:1px solid #bbf7d0;background:#f0fdf4;border-radius:8px;font-size:14px;"><input type="radio" name="sk_tf_' + idx + '_' + q + '" value="true" /> صَحِيحٌ</label>' +
            '<label style="padding:4px 10px;border:1px solid #fecaca;background:#fef2f2;border-radius:8px;font-size:14px;"><input type="radio" name="sk_tf_' + idx + '_' + q + '" value="false" /> خَطَأٌ</label>' +
          '</div></div>';
      }).join('');
    } else if (ex.type === 'bank' || ex.type === 'fill') {
      var bank = Array.isArray(ex.bank) && ex.bank.length
        ? '<div dir="rtl" style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:#f8fafc;border-radius:8px;margin-bottom:8px;">' +
            ex.bank.map(function (w) {
              return '<button type="button" class="tl-sk-bank-btn" data-ex-idx="' + idx + '" data-word="' + w + '" style="padding:5px 12px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:18px;font-size:16px;font-weight:700;cursor:pointer;">' + w + '</button>';
            }).join('') + '</div>'
        : '';
      body = bank + items.map(function (it, q) {
        return '<div dir="rtl" st
