(function () {
  var LESSONS_KEY = 'arab_tl_lessons_v3';
  var SCORES_KEY = 'arab_tl_scores_v3';
  var ACTIVE_KEY = 'arab_tl_active_v3';
  var DB_NAME = 'ArabTiliAudioV3';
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

  function parseVocabLines(txt) {
    return (txt || '').split('\n').map(function (line) {
      var l = line.trim();
      if (!l) return null;
      var p = l.split('|');
      if (p.length < 2) p = l.split('=');
      return p.length >= 2 ? { ar: p[0].trim(), uz: p.slice(1).join(' ').trim() } : { ar: l, uz: '' };
    }).filter(Boolean);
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
          '<div><div style="font-size:12px;opacity:0.9;">Tinglash bo‘limi • Toza skelet</div>' +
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
      : '<div style="grid-column:1/-1;font-size:13px;color:#64748b;">Hali lug‘at yuklanmagan.</div>';

    var rawVocab = vocab.map(function (v) { return v.ar + (v.uz ? ' | ' + v.uz : ''); }).join('\n');

    var exHtml = exs.length
      ? exs.map(function (ex, i) {
          var pts = saved.parts[i] ? saved.parts[i].earned : 0;
          return renderExerciseCard(ex, i, pts, ex.points || 20);
        }).join('')
      : '<div style="background:#fff;border:1px dashed #cbd5e1;border-radius:12px;padding:16px;text-align:center;color:#64748b;font-size:14px;">Hali mashqlar yuklanmagan.</div>';

    return (
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">1️⃣ Lug‘at (' + vocab.length + ' ta so‘z)</h3>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" id="tlSkToggleVocabView" style="padding:5px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;font-size:12px;">Yashirish / Ko‘rsatish</button>' +
            '<button type="button" id="tlSkToggleVocabEdit" style="padding:5px 10px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:600;cursor:pointer;font-size:12px;">+ Lug‘at yuklash</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkVocabEditor" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:10px;">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">' +
            '<input type="file" id="tlSkVocabImg" accept="image/*" style="font-size:12px;" />' +
            '<button type="button" id="tlSkExtractVocabBtn" style="background:#0369a1;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">🤖 JPG rasmdan lug‘at olish</button>' +
          '</div>' +
          '<textarea id="tlSkVocabText" rows="5" placeholder="arabcha so‘z | o‘zbekcha tarjima" style="width:100%;padding:8px;border:1px solid #94a3b8;border-radius:8px;font-size:14px;box-sizing:border-box;direction:auto;">' + rawVocab + '</textarea>' +
          '<button type="button" id="tlSkSaveVocabBtn" style="margin-top:6px;background:#15803d;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;">Lug‘atni saqlash</button>' +
        '</div>' +
        '<div id="tlSkVocabGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px;">' + vocabHtml + '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">2️⃣ MP3 audio yuklash</h3>' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<span id="tlSkAudioBadge" style="font-size:12px;color:#64748b;">MP3 yuklanmagan</span>' +
            '<input type="file" id="tlSkAudioFile" accept="audio/*,.mp3,.wav,.m4a" style="font-size:12px;max-width:200px;" />' +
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

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">3️⃣ Audio matni</h3>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" id="tlSkToggleTransView" style="padding:5px 10px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:6px;font-weight:600;cursor:pointer;font-size:12px;">👁 Ko‘rsatish / Yashirish</button>' +
            '<button type="button" id="tlSkToggleTransEdit" style="padding:5px 10px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:600;cursor:pointer;font-size:12px;">+ Matn yuklash</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkTransRead" style="display:none;margin-top:10px;padding:12px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:8px;font-size:17px;line-height:1.9;white-space:pre-wrap;direction:auto;">' +
          (lesson.transcript || 'Hali audio matni yuklanmagan.') +
        '</div>' +
        '<div id="tlSkTransEditor" style="display:none;margin-top:10px;">' +
          '<textarea id="tlSkTransInput" rows="5" placeholder="Audioning arabcha matnini shu yerga joylashtiring..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:16px;box-sizing:border-box;direction:auto;">' + (lesson.transcript || '') + '</textarea>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">' +
            '<button type="button" id="tlSkSaveTransBtn" style="background:#15803d;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;">Matnni saqlash</button>' +
            '<button type="button" id="tlSkHarakatTransBtn" style="background:#0369a1;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;">🤖 Harakat va tarjima qo‘shish</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">4️⃣ Mashqlar (' + exs.length + ' ta)</h3>' +
          '<button type="button" id="tlSkToggleExBuilder" style="padding:6px 12px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:600;cursor:pointer;font-size:12px;">+ Mashq qo‘shish (JPG / Matn)</button>' +
        '</div>' +
        '<div id="tlSkExBuilderBox" style="display:none;margin-top:10px;padding:12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">' +
            '<input type="file" id="tlSkExImgFile" accept="image/*" style="font-size:12px;" />' +
            '<button type="button" id="tlSkParseExImgBtn" style="background:#15803d;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">🤖 JPG rasmdan mashq yaratish</button>' +
            '<span id="tlSkExBuildStatus" style="font-size:12px;color:#0369a1;"></span>' +
          '</div>' +
          '<textarea id="tlSkExRawText" rows="4" placeholder="Yoki mashq matnini shu yerga yozing..." style="width:100%;padding:8px;border:1px solid #94a3b8;border-radius:8px;font-size:14px;box-sizing:border-box;direction:auto;"></textarea>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">' +
            '<button type="button" id="tlSkParseExTextBtn" style="background:#0369a1;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">🤖 Matndan mashq yaratish</button>' +
            '<button type="button" id="tlSkAddDictationBtn" style="background:#475569;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">✍️ Diktant qo‘shish</button>' +
          '</div>' +
        '</div>' +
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
        return '<div dir="rtl" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:17px;">' +
          '<strong>' + (q + 1) + '.</strong><span>' + (it.before || '') + '</span>' +
          '<input type="text" class="tl-sk-fill-inp-' + idx + '" dir="rtl" placeholder="..." style="padding:5px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:16px;width:150px;text-align:center;" />' +
          '<span>' + (it.after || '') + '</span></div>';
      }).join('');
    } else {
      body = '<textarea id="tlSkDictInput_' + idx + '" dir="rtl" rows="4" placeholder="Eshitgan yoki tushungan javobingizni shu yerga yozing..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:18px;line-height:1.8;box-sizing:border-box;"></textarea>';
    }

    return '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<h4 style="margin:0;font-size:15px;color:#0f172a;">' + (idx + 1) + '-mashq: ' + (ex.title || 'Topshiriq') + '</h4>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span id="tlSkPartBadge_' + idx + '" style="font-size:12px;font-weight:700;color:#15803d;">Ball: ' + pts + '/' + maxPts + '</span>' +
          '<button type="button" class="tl-sk-del-ex" data-ex-idx="' + idx + '" style="border:none;background:#fee2e2;color:#b91c1c;padding:3px 8px;border-radius:6px;font-size:11px;cursor:pointer;">O‘chirish</button>' +
        '</div>' +
      '</div>' + body +
      '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
        '<button type="button" class="tl-sk-grade-btn" data-ex-idx="' + idx + '" style="background:#15803d;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">🤖 AI bilan tekshirish va ballni saqlash</button>' +
        '<span id="tlSkExStatus_' + idx + '" style="font-size:13px;font-weight:600;"></span>' +
      '</div>' +
      '<div id="tlSkExFeedback_' + idx + '" style="display:none;margin-top:8px;padding:10px;background:#f8fafc;border-radius:8px;font-size:14px;line-height:1.7;white-space:pre-wrap;"></div>' +
    '</div>';
  }

  function bindEvents(view, lesson) {
    var sel = view.querySelector('#tlSkLessonSelect');
    if (sel) sel.onchange = function (e) {
      if (e.target.value) { localStorage.setItem(ACTIVE_KEY, e.target.value); renderTinglashSkeleton(); }
    };

    var newBtn = view.querySelector('#tlSkNewLessonBtn');
    if (newBtn) newBtn.onclick = function () {
      var b = view.querySelector('#tlSkNewBox');
      b.style.display = b.style.display === 'none' ? 'block' : 'none';
    };

    var saveNew = view.querySelector('#tlSkCreateSaveBtn');
    if (saveNew) saveNew.onclick = function () {
      var title = (view.querySelector('#tlSkNewTitleInput').value || '').trim();
      if (!title) return;
      var list = getLessons(), id = 'ls_' + Date.now();
      list.push({ id: id, title: title, vocab: [], transcript: '', exercises: [] });
      saveLessons(list);
      localStorage.setItem(ACTIVE_KEY, id);
      renderTinglashSkeleton();
    };

    var scBtn = view.querySelector('#tlSkScoresBtn');
    if (scBtn) scBtn.onclick = function () {
      var p = view.querySelector('#tlSkScoresPanel');
      p.style.display = p.style.display === 'none' ? 'block' : 'none';
      updateScoreUI(lesson ? lesson.id : '');
    };

    if (!lesson) return;

    var delBtn = view.querySelector('#tlSkDeleteLessonBtn');
    if (delBtn) delBtn.onclick = function () {
      if (!confirm('Darsni o‘chirasizmi?')) return;
      var list = getLessons().filter(function (x) { return x.id !== lesson.id; });
      saveLessons(list);
      localStorage.setItem(ACTIVE_KEY, list[0] ? list[0].id : '');
      renderTinglashSkeleton();
    };

    view.querySelectorAll('.tl-sk-speak').forEach(function (b) {
      b.onclick = function () { speakArabic(b.getAttribute('data-ar')); };
    });

    view.querySelector('#tlSkToggleVocabView').onclick = function () {
      var g = view.querySelector('#tlSkVocabGrid');
      g.style.display = g.style.display === 'none' ? 'grid' : 'none';
    };

    view.querySelector('#tlSkToggleVocabEdit').onclick = function () {
      var ed = view.querySelector('#tlSkVocabEditor');
      ed.style.display = ed.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlSkExtractVocabBtn').onclick = async function () {
      var f = view.querySelector('#tlSkVocabImg');
      if (!f.files || !f.files[0]) { alert('Avval lug‘at rasmini tanlang.'); return; }
      try {
        var raw = await window.processMediaWithAI(f.files[0]);
        view.querySelector('#tlSkVocabText').value = await window.askAI(
          'Quyidagi matndan faqat arabcha so‘zlar va ularning o‘zbekcha tarjimasini ajratib, har bir qatorni "arabcha | o‘zbekcha" shaklida yoz:\n\n' + raw
        );
      } catch (e) { alert('Xato: ' + e.message); }
    };

    view.querySelector('#tlSkSaveVocabBtn').onclick = function () {
      var list = getLessons();
      var idx = list.findIndex(function (x) { return x.id === lesson.id; });
      if (idx !== -1) {
        list[idx].vocab = parseVocabLines(view.querySelector('#tlSkVocabText').value || '');
        saveLessons(list);
      }
      renderTinglashSkeleton();
    };

    loadAudioBlob(lesson.id + '__main').then(function (file) {
      if (!file) return;
      var a = document.getElementById('tlSkMainAudio');
      var w = document.getElementById('tlSkAudioPlayerWrap');
      var b = document.getElementById('tlSkAudioBadge');
      if (a && w) {
        a.src = URL.createObjectURL(file);
        w.style.display = 'block';
        b.style.color = '#15803d';
        b.textContent = '✓ Saqlangan (' + (file.name || 'audio.mp3') + ')';
      }
    });

    view.querySelector('#tlSkAudioFile').onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      saveAudioBlob(lesson.id + '__main', file).then(function () {
        var a = document.getElementById('tlSkMainAudio');
        var w = document.getElementById('tlSkAudioPlayerWrap');
        var b = document.getElementById('tlSkAudioBadge');
        a.src = URL.createObjectURL(file);
        w.style.display = 'block';
        b.style.color = '#15803d';
        b.textContent = '✓ Saqlandi (' + file.name + ')';
      });
    };

    view.querySelector('#tlSkToggleTransView').onclick = function () {
      var r = view.querySelector('#tlSkTransRead');
      r.style.display = r.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlSkToggleTransEdit').onclick = function () {
      var ed = view.querySelector('#tlSkTransEditor');
      ed.style.display = ed.style.display === 'none' ? 'block' : 'none';
    };

    view.querySelector('#tlSkSaveTransBtn').onclick = function () {
      var list = getLessons();
      var idx = list.findIndex(function (x) { return x.id === lesson.id; });
      if (idx !== -1) {
        list[idx].transcript = view.querySelector('#tlSkTransInput').value || '';
        saveLessons(list);
      }
      renderTinglashSkeleton();
    };

    view.querySelector('#tlSkHarakatTransBtn').onclick = async function () {
      var inp = view.querySelector('#tlSkTransInput');
      if (!inp.value.trim()) { alert('Avval matn kiriting.'); return; }
      try {
        inp.value = await window.askAI('Quyidagi arabcha matnga to‘liq harakat (tashkil) qo‘y va pastidan o‘zbekcha tarjimasini yoz:\n\n' + inp.value);
      } catch (e) { alert('Xato: ' + e.message); }
    };

    view.querySelector('#tlSkToggleExBuilder').onclick = function () {
      var b = view.querySelector('#tlSkExBuilderBox');
      b.style.display = b.style.display === 'none' ? 'block' : 'none';
    };

    async function buildExFromText(src) {
      var st = view.querySelector('#tlSkExBuildStatus');
      st.textContent = 'AI interaktiv mashq tuzmoqda...';
      var prompt =
        'Quyidagi arabcha mashq matnini sof JSON formatiga o‘gir (boshqa matn yozma):\n' +
        '{"title":"Mashq nomi","type":"fill|choice|tf|bank|dictation","points":20,"bank":["soz1"],"items":[{"before":"...","after":"..."},{"q":"...","opts":{"A":"...","B":"...","C":"..."}},{"text":"..."}]}\n\nMatn:\n' + src;
      var resp = await window.askAI(prompt);
      var parsed = extractJsonBlock(resp);
      var list = getLessons();
      var idx = list.findIndex(function (x) { return x.id === lesson.id; });
      if (idx !== -1) {
        list[idx].exercises = (list[idx].exercises || []).concat(Array.isArray(parsed) ? parsed : [parsed]);
        saveLessons(list);
      }
      renderTinglashSkeleton();
    }

    view.querySelector('#tlSkParseExImgBtn').onclick = async function () {
      var f = view.querySelector('#tlSkExImgFile');
      if (!f.files || !f.files[0]) { alert('Avval mashq rasmini tanlang.'); return; }
      view.querySelector('#tlSkExBuildStatus').textContent = 'Rasm o‘qilmoqda...';
      try {
        var txt = await window.processMediaWithAI(f.files[0]);
        await buildExFromText(txt);
      } catch (e) { view.querySelector('#tlSkExBuildStatus').textContent = 'Xato: ' + e.message; }
    };

    view.querySelector('#tlSkParseExTextBtn').onclick = async function () {
      var raw = (view.querySelector('#tlSkExRawText').value || '').trim();
      if (!raw) { alert('Avval mashq matnini kiriting.'); return; }
      try { await buildExFromText(raw); }
      catch (e) { view.querySelector('#tlSkExBuildStatus').textContent = 'Xato: ' + e.message; }
    };

    view.querySelector('#tlSkAddDictationBtn').onclick = function () {
      var list = getLessons();
      var idx = list.findIndex(function (x) { return x.id === lesson.id; });
      if (idx !== -1) {
        list[idx].exercises = (list[idx].exercises || []).concat([{ title: 'اِسْتَمِعْ وَ اكْتُبْ (Diktant)', type: 'dictation', points: 20, items: [] }]);
        saveLessons(list);
      }
      renderTinglashSkeleton();
    };

    view.querySelectorAll('.tl-sk-bank-btn').forEach(function (b) {
      b.onclick = function () {
        var inps = Array.from(view.querySelectorAll('.tl-sk-fill-inp-' + b.getAttribute('data-ex-idx')));
        var empty = inps.find(function (i) { return !i.value.trim(); });
        if (empty) empty.value = b.getAttribute('data-word');
      };
    });

    view.querySelectorAll('.tl-sk-del-ex').forEach(function (b) {
      b.onclick = function () {
        var list = getLessons();
        var lIdx = list.findIndex(function (x) { return x.id === lesson.id; });
        if (lIdx !== -1) {
          list[lIdx].exercises.splice(Number(b.getAttribute('data-ex-idx')), 1);
          saveLessons(list);
        }
        renderTinglashSkeleton();
      };
    });

    view.querySelectorAll('.tl-sk-grade-btn').forEach(function (b) {
      b.onclick = async function () {
        var exIdx = Number(b.getAttribute('data-ex-idx'));
        var cur = getLessons().find(function (x) { return x.id === lesson.id; }) || lesson;
        var ex = cur.exercises[exIdx];
        if (!ex) return;

        var st = document.getElementById('tlSkExStatus_' + exIdx);
        var fb = document.getElementById('tlSkExFeedback_' + exIdx);
        st.style.color = '#0369a1';
        st.textContent = 'Tekshirilmoqda...';

        var ans = '';
        if (ex.type === 'choice') {
          ans = (ex.items || []).map(function (it, q) {
            var r = view.querySelector('input[name="sk_ch_' + exIdx + '_' + q + '"]:checked');
            return (q + 1) + ') ' + it.q + ' -> ' + (r ? r.value + ') ' + it.opts[r.value] : 'tanlanmagan');
          }).join('\n');
        } else if (ex.type === 'tf') {
          ans = (ex.items || []).map(function (it, q) {
            var r = view.querySelector('input[name="sk_tf_' + exIdx + '_' + q + '"]:checked');
            return (q + 1) + ') ' + (it.text || it.q) + ' -> ' + (r ? (r.value === 'true' ? 'صحيح' : 'خطأ') : 'tanlanmagan');
          }).join('\n');
        } else if (ex.type === 'bank' || ex.type === 'fill') {
          var inps = Array.from(view.querySelectorAll('.tl-sk-fill-inp-' + exIdx));
          ans = (ex.items || []).map(function (it, q) {
            return (q + 1) + ') ' + (it.before || '') + ' [' + (inps[q] && inps[q].value ? inps[q].value : 'bo‘sh') + '] ' + (it.after || '');
          }).join('\n');
        } else {
          var d = document.getElementById('tlSkDictInput_' + exIdx);
          ans = d ? d.value : '';
        }

        var maxPts = ex.points || 20;
        try {
          var reply = await window.askAI(
            'Arab tili tinglash mashqini bahola. Maksimal ball: ' + maxPts + '.\n' +
            (cur.transcript ? 'Asl audio matni:\n' + cur.transcript + '\n\n' : '') +
            'Mashq: ' + (ex.title || '') + '\nJavoblar:\n' + ans +
            '\n\nO‘zbek tilida qisqa tahlil ber va birinchi qatorda albatta "BALL: X/' + maxPts + '" deb yoz.'
          );
          var m = reply.match(/BALL:\s*(\d+)/i);
          if (m) {
            var earned = Math.min(maxPts, parseInt(m[1], 10) || 0);
            saveExerciseScore(lesson.id, exIdx, earned, maxPts);
            var pb = document.getElementById('tlSkPartBadge_' + exIdx);
            if (pb) pb.textContent = 'Ball: ' + earned + '/' + maxPts;
          }
          st.style.color = '#15803d';
          st.textContent = reply.split('\n')[0] + ' (Saqlandi)';
          fb.style.display = 'block';
          fb.textContent = reply;
        } catch (e) {
          st.style.color = '#b91c1c';
          st.textContent = 'Xato: ' + e.message;
        }
      };
    });
  }

  function hideTinglash() {
    var view = document.getElementById('tinglashCustomView');
    if (view) view.style.display = 'none';
    var main = document.querySelector('main') || document.body;
    Array.from(main.children).forEach(function (ch) {
      if (ch.id !== 'tinglashCustomView') ch.style.display = '';
    });
  }

  window.renderTinglashModule = renderTinglashSkeleton;

  setInterval(function () {
    var txt = document.body ? document.body.innerText : '';
    var hasPlaceholder = txt.indexOf('Keyingi qadamda bu bo') !== -1;
    var view = document.getElementById('tinglashCustomView');
    if (hasPlaceholder && (!view || view.style.display === 'none')) {
      renderTinglashSkeleton();
    }
  }, 400);

  document.addEventListener('click', function (e) {
    var item = e.target.closest('button, a, li, div');
    if (!item) return;
    var txt = (item.textContent || '').trim();
    if (/4\.\s*Tinglash/i.test(txt)) setTimeout(renderTinglashSkeleton, 60);
    else if (/(1\.\s*Lug|2\.\s*Tarjima|3\.\s*Mashq|5\.\s*Gapirish|6\.\s*Kitaba|7\.\s*Grammatika|Sozlamalar)/i.test(txt)) hideTinglash();
  }, true);
})();
