(function () {
  var LESSONS_KEY = 'arab_tinglash_skeleton_lessons_v1';
  var SCORES_KEY = 'arab_tinglash_skeleton_scores_v1';
  var ACTIVE_KEY = 'arab_tinglash_skeleton_active_v1';
  var DB_NAME = 'ArabTiliSkeletonAudioDB';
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

  function getLessons() {
    try {
      var raw = localStorage.getItem(LESSONS_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function saveLessons(list) {
    localStorage.setItem(LESSONS_KEY, JSON.stringify(list));
  }

  function getScoresMap() {
    try {
      return JSON.parse(localStorage.getItem(SCORES_KEY) || '{}');
    } catch (e) {
      return {};
    }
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
    var earned = 0;
    var max = 0;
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
      var clean = text.split('—')[0].split('-')[0].trim();
      var u = new SpeechSynthesisUtterance(clean);
      u.lang = 'ar-SA';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  window._tlSkSeek = function (domId, sec) {
    var el = document.getElementById(domId);
    if (el) el.currentTime = Math.max(0, (el.currentTime || 0) + sec);
  };

  window._tlSkRate = function (domId, rate) {
    var el = document.getElementById(domId);
    if (el) el.playbackRate = rate;
  };

  function updateScoreUI(activeLessonId) {
    var sum = getLessonScoreSummary(activeLessonId);
    var badge = document.getElementById('tlSkTotalBadge');
    if (badge) badge.textContent = sum.earned + ' / ' + sum.max + ' ball';

    var listBox = document.getElementById('tlSkScoresTable');
    if (listBox) {
      var lessons = getLessons();
      if (lessons.length === 0) {
        listBox.innerHTML = '<div style="font-size:13px;color:#64748b;">Hali darslar qo‘shilmagan.</div>';
        return;
      }
      listBox.innerHTML = lessons.map(function (ls) {
        var s = getLessonScoreSummary(ls.id);
        var rec = getScoresMap()[ls.id];
        return (
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;padding:7px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;">' +
            '<strong>' + ls.title + '</strong>' +
            '<span style="color:#0f766e;font-weight:700;">' +
              (rec && rec.updatedAt ? rec.updatedAt + ' • ' : '') +
              '<span style="background:#dcfce7;color:#166534;padding:2px 9px;border-radius:12px;">Natija: ' + s.earned + ' / ' + s.max + ' ball</span>' +
            '</span>' +
          '</div>'
        );
      }).join('');
    }
  }

  function extractJsonBlock(rawText) {
    var cleaned = (rawText || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var firstBrace = cleaned.indexOf('{');
    var firstBracket = cleaned.indexOf('[');
    var start = -1;
    var end = -1;
    if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      start = firstBrace;
      end = cleaned.lastIndexOf('}');
    } else if (firstBracket !== -1) {
      start = firstBracket;
      end = cleaned.lastIndexOf(']');
    }
    if (start !== -1 && end !== -1 && end > start) {
      cleaned = cleaned.substring(start, end + 1);
    }
    return JSON.parse(cleaned);
  }

  function parseVocabLines(text) {
    return (text || '').split('\n').map(function (line) {
      var l = line.trim();
      if (!l) return null;
      var parts = l.split('|');
      if (parts.length < 2) parts = l.split('=');
      if (parts.length < 2) parts = l.split(' : ');
      if (parts.length >= 2) {
        return { ar: parts[0].trim(), uz: parts.slice(1).join(' ').trim() };
      }
      return { ar: l, uz: '' };
    }).filter(Boolean);
  }

  function renderTinglashSkeleton() {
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
    var activeId = localStorage.getItem(ACTIVE_KEY);
    var lesson = lessons.find(function (l) { return l.id === activeId; }) || lessons[0] || null;
    if (lesson) localStorage.setItem(ACTIVE_KEY, lesson.id);

    var selectHtml = lessons.length > 0
      ? lessons.map(function (l) {
          var s = getLessonScoreSummary(l.id);
          return '<option value="' + l.id + '"' + (lesson && l.id === lesson.id ? ' selected' : '') + '>' + l.title + ' (' + s.earned + '/' + s.max + ')</option>';
        }).join('')
      : '<option value="">— Hali dars yaratilmagan —</option>';

    var sum = lesson ? getLessonScoreSummary(lesson.id) : { earned: 0, max: 100 };

    view.innerHTML =
      // SARLAVHA VA BOSHQARUV PANELI
      '<div style="background:linear-gradient(135deg,#0f766e,#115e59);color:#fff;padding:16px 18px;border-radius:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
          '<div>' +
            '<div style="font-size:12px;opacity:0.9;">Tinglash bo‘limi • Modulli konstruktor</div>' +
            '<h2 style="margin:4px 0 0;font-size:19px;">' + (lesson ? lesson.title : 'Yangi dars yarating') + '</h2>' +
          '</div>' +
          '<div style="background:rgba(255,255,255,0.2);padding:8px 14px;border-radius:10px;font-weight:700;font-size:15px;">' +
            'Ball: <span id="tlSkTotalBadge">' + sum.earned + ' / ' + sum.max + ' ball</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center;">' +
          '<select id="tlSkLessonSelect" style="padding:7px 10px;border-radius:8px;border:none;font-size:14px;font-weight:600;color:#0f172a;min-width:210px;">' + selectHtml + '</select>' +
          '<button type="button" id="tlSkNewLessonBtn" style="background:#f59e0b;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:700;cursor:pointer;font-size:13px;">+ Yangi dars</button>' +
          '<button type="button" id="tlSkScoresBtn" style="background:rgba(255,255,255,0.22);color:#fff;border:1px solid rgba(255,255,255,0.4);padding:7px 12px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">🏆 Saqlangan ballar</button>' +
          (lesson ? '<button type="button" id="tlSkDeleteLessonBtn" style="background:rgba(220,38,38,0.85);color:#fff;border:none;padding:7px 10px;border-radius:8px;font-size:12px;cursor:pointer;">🗑 Darsni o‘chirish</button>' : '') +
        '</div>' +
      '</div>' +

      // SAQLANGAN BALLAR JADVALI
      '<div id="tlSkScoresPanel" style="display:none;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:12px;margin-bottom:14px;">' +
        '<div style="font-weight:700;color:#166534;margin-bottom:8px;font-size:14px;">🏆 Barcha darslar bo‘yicha saqlangan natijalar:</div>' +
        '<div id="tlSkScoresTable" style="display:flex;flex-direction:column;gap:6px;"></div>' +
      '</div>' +

      // YANGI DARS YARATISH OYNASI
      '<div id="tlSkNewBox" style="display:' + (lesson ? 'none' : 'block') + ';background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<h3 style="margin:0 0 8px;font-size:15px;color:#92400e;">➕ Yangi bo‘sh tinglash darsi yaratish</h3>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<input type="text" id="tlSkNewTitleInput" placeholder="Dars nomi (masalan: 1-dars: التَّعَارُفُ)" style="flex:1;min-width:220px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;" />' +
          '<button type="button" id="tlSkCreateSaveBtn" style="background:#15803d;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:600;cursor:pointer;">Yaratish</button>' +
        '</div>' +
      '</div>' +

      (lesson ? renderLessonWorkspace(lesson) : '');

    bindWorkspaceEvents(view, lesson);
    updateScoreUI(lesson ? lesson.id : '');
  }

  function renderLessonWorkspace(lesson) {
    var vocabList = Array.isArray(lesson.vocab) ? lesson.vocab : [];
    var exercises = Array.isArray(lesson.exercises) ? lesson.exercises : [];
    var savedRec = getScoresMap()[lesson.id] || { parts: {} };

    var vocabCardsHtml = vocabList.length > 0
      ? vocabList.map(function (v) {
          return (
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;text-align:center;">' +
              '<div dir="rtl" style="font-size:19px;font-weight:700;color:#0f172a;margin-bottom:4px;">' + v.ar + '</div>' +
              '<div style="font-size:12px;color:#475569;margin-bottom:6px;">' + (v.uz || '') + '</div>' +
              '<button type="button" class="tl-sk-speak" data-ar="' + v.ar + '" style="font-size:11px;padding:3px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;">🔊 Tinglash</button>' +
            '</div>'
          );
        }).join('')
      : '<div style="grid-column:1/-1;font-size:13px;color:#64748b;padding:8px;">Hali lug‘at yuklanmagan. «+ Lug‘at yuklash» tugmasini bosing.</div>';

    var vocabRawLines = vocabList.map(function (v) { return v.ar + (v.uz ? ' | ' + v.uz : ''); }).join('\n');

    var exercisesHtml = exercises.length > 0
      ? exercises.map(function (ex, idx) {
          var partScore = savedRec.parts[idx] ? savedRec.parts[idx].earned : 0;
          var maxPts = ex.points || 20;
          return renderSingleExerciseCard(lesson.id, ex, idx, partScore, maxPts);
        }).join('')
      : '<div style="background:#fff;border:1px dashed #cbd5e1;border-radius:12px;padding:18px;text-align:center;color:#64748b;font-size:14px;">' +
          'Hali mashqlar yuklanmagan. Yuqoridagi <strong>«4️⃣ Mashqlarni yuklash»</strong> tugmasini bosib kitob mashqlari rasmini (JPG) yoki matnini yuklang.' +
        '</div>';

    return (
      // 1-BLOK: LUG'ATNI ALOHIDA YUKLASH VA KO'RISH
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">1️⃣ Dars lug‘ati (' + vocabList.length + ' ta so‘z)</h3>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" id="tlSkToggleVocabView" style="padding:5px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;font-size:12px;">Yashirish / Ko‘rsatish</button>' +
            '<button type="button" id="tlSkToggleVocabEdit" style="padding:5px 10px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:600;cursor:pointer;font-size:12px;">+ Lug‘at yuklash</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkVocabEditor" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:10px;">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">' +
            '<span style="font-size:12px;color:#334155;">Kitob lug‘at rasmidan (JPG) olish:</span>' +
            '<input type="file" id="tlSkVocabImg" accept="image/*" style="font-size:12px;" />' +
            '<button type="button" id="tlSkExtractVocabBtn" style="background:#0369a1;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">🤖 Rasmdan lug‘at yasash</button>' +
          '</div>' +
          '<textarea id="tlSkVocabText" rows="5" placeholder="Har bir qatorga: arabcha so‘z | o‘zbekcha tarjimasi&#10;Masalan: طَالِبٌ — طُلَّابٌ | o‘quvchi — o‘quvchilar" style="width:100%;padding:8px;border:1px solid #94a3b8;border-radius:8px;font-size:14px;line-height:1.6;box-sizing:border-box;direction:auto;">' + vocabRawLines + '</textarea>' +
          '<button type="button" id="tlSkSaveVocabBtn" style="margin-top:6px;background:#15803d;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;">Lug‘atni saqlash</button>' +
        '</div>' +
        '<div id="tlSkVocabGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px;">' + vocabCardsHtml + '</div>' +
      '</div>' +

      // 2-BLOK: MP3 AUDIONI ALOHIDA YUKLASH
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">2️⃣ MP3 audio faylni yuklash</h3>' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
            '<span id="tlSkAudioBadge" style="font-size:12px;color:#64748b;">MP3 yuklanmagan</span>' +
            '<input type="file" id="tlSkAudioFile" accept="audio/*,.mp3,.wav,.m4a" style="font-size:12px;max-width:200px;" />' +
          '</div>' +
        '</div>' +
        '<div id="tlSkAudioPlayerWrap" style="display:none;margin-top:10px;">' +
          '<audio id="tlSkMainAudio" controls style="width:100%;height:38px;"></audio>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' +
            '<button type="button" onclick="window._tlSkSeek(\'tlSkMainAudio\', -5)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">⏪ -5s</button>' +
            '<button type="button" onclick="window._tlSkRate(\'tlSkMainAudio\', 0.75)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">0.75x</button>' +
            '<button type="button" onclick="window._tlSkRate(\'tlSkMainAudio\', 1)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">1.0x</button>' +
            '<button type="button" onclick="window._tlSkRate(\'tlSkMainAudio\', 1.25)" style="padding:4px 10px;font-size:12px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;">1.25x</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // 3-BLOK: AUDIO MATNINI ALOHIDA YUKLASH
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">3️⃣ Audio matni (Avval tinglang, keyin ochib tekshiring)</h3>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" id="tlSkToggleTransView" style="padding:5px 10px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:6px;font-weight:600;cursor:pointer;font-size:12px;">👁 Matnni ko‘rsatish / yashirish</button>' +
            '<button type="button" id="tlSkToggleTransEdit" style="padding:5px 10px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:600;cursor:pointer;font-size:12px;">+ Matn yuklash</button>' +
          '</div>' +
        '</div>' +
        '<div id="tlSkTransRead" style="display:none;margin-top:10px;padding:12px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:8px;font-size:17px;line-height:1.9;white-space:pre-wrap;direction:auto;">' +
          (lesson.transcript || 'Hali audio matni yuklanmagan.') +
        '</div>' +
        '<div id="tlSkTransEditor" style="display:none;margin-top:10px;">' +
          '<textarea id="tlSkTransInput" rows="6" placeholder="Audioning arabcha matnini shu yerga joylashtiring..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:16px;line-height:1.7;box-sizing:border-box;direction:auto;">' + (lesson.transcript || '') + '</textarea>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">' +
            '<button type="button" id="tlSkSaveTransBtn" style="background:#15803d;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;">Matnni saqlash</button>' +
            '<button type="button" id="tlSkHarakatTransBtn" style="background:#0369a1;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;">🤖 Harakat va tarjima qo‘shish</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // 4-BLOK: MASHQLARNI ALOHIDA YUKLASH
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15px;color:#0f172a;">4️⃣ Mashqlarni yuklash (' + exercises.length + ' ta mashq)</h3>' +
          '<button type="button" id="tlSkToggleExBuilder" style="padding:6px 12px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:600;cursor:pointer;font-size:12px;">+ Mashq qo‘shish (JPG rasmdan / matndan)</button>' +
        '</div>' +
        '<div id="tlSkExBuilderBox" style="display:none;margin-top:10px;padding:12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">' +
          '<div style="font-size:13px;font-weight:600;color:#0f172a;margin-bottom:6px;">A) Kitob mashq sahifasi rasmidan (JPG) avtomatik interaktiv mashq yasash:</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">' +
          
