var DEFAULT_CF_ACCOUNT = 'e99cebbde4f53e5e1c626b185c06fea8';
var DEFAULT_CF_TOKEN = 'cfut_j8HnwzRI4Gbtj3Sz9bR0iuw3Ftj6b3kuBl1sXP0c32acb92a';

function syncAllProvidersUI() {
  try {
    document.querySelectorAll('option').forEach(function (opt) {
      if (/github|gpt-4o|groq|hugging/i.test(opt.textContent)) {
        opt.textContent = '2. Cohere — Command (bepul)';
      }
    });
    document.querySelectorAll('label, div, span, p').forEach(function (el) {
      if (el.children.length === 0 && /github\s*token|groq\s*api|hugging\s*face/i.test(el.textContent)) {
        el.textContent = 'Cohere API kalit:';
      }
    });

    var selects = Array.from(document.querySelectorAll('select'));
    var sel = selects.find(function (s) {
      return /gemini|cohere|openrouter|cloudflare|github/i.test(s.textContent || '');
    });
    if (sel && !sel.querySelector('option[value="cloudflare"]')) {
      var opt4 = document.createElement('option');
      opt4.value = 'cloudflare';
      opt4.textContent = '4. Cloudflare Workers AI — Llama 3.3 + Audio/JPG (bepul)';
      sel.appendChild(opt4);
      if (localStorage.getItem('arab_active_ai') === 'cloudflare') {
        sel.value = 'cloudflare';
      }
    }

    var orInp = document.getElementById('openrouterKey') ||
      Array.from(document.querySelectorAll('input')).find(function (i) {
        return /sk-or|openrouter/i.test(i.id + i.name + i.placeholder);
      });

    if (orInp && !document.getElementById('cfAccountId')) {
      var container = orInp.parentElement;
      var cfWrap = document.createElement('div');
      cfWrap.id = 'cfSettingsWrap';
      cfWrap.style.cssText = 'margin-top:12px;padding-top:10px;border-top:1px dashed #cbd5e1;';
      cfWrap.innerHTML =
        '<label style="display:block;font-size:13px;color:#475569;margin-bottom:4px;">Cloudflare Account ID:</label>' +
        '<input type="text" id="cfAccountId" placeholder="32 belgili Account ID..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:10px;box-sizing:border-box;" />' +
        '<label style="display:block;font-size:13px;color:#475569;margin-bottom:4px;">Cloudflare API Token:</label>' +
        '<input type="password" id="cfApiToken" placeholder="Cloudflare Workers AI Token..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;" />';

      container.parentElement.insertBefore(cfWrap, container.nextSibling);

      var accEl = document.getElementById('cfAccountId');
      var tokEl = document.getElementById('cfApiToken');
      accEl.value = localStorage.getItem('cf_account_id') || DEFAULT_CF_ACCOUNT;
      tokEl.value = localStorage.getItem('cf_api_token') || DEFAULT_CF_TOKEN;

      accEl.addEventListener('input', function () { localStorage.setItem('cf_account_id', accEl.value.trim()); });
      tokEl.addEventListener('input', function () { localStorage.setItem('cf_api_token', tokEl.value.trim()); });
    }
  } catch (e) {}
}

function getAllSavedKeys() {
  var inputs = Array.from(document.querySelectorAll('input'));
  var gemInp = document.getElementById('geminiKey') || inputs.find(function (i) { return /gemini/i.test(i.id + i.name + i.placeholder); });
  var cohereInp = document.getElementById('cohereKey') || document.getElementById('groqKey') || document.getElementById('githubKey') || document.getElementById('githubToken') || inputs.find(function (i) { return /cohere|gsk_|groq|github/i.test(i.id + i.name + i.placeholder); });
  var orInp = document.getElementById('openrouterKey') || inputs.find(function (i) { return /sk-or|openrouter/i.test(i.id + i.name + i.placeholder); });
  var cfAccInp = document.getElementById('cfAccountId');
  var cfTokInp = document.getElementById('cfApiToken');

  var cfAcc = (cfAccInp && cfAccInp.value ? cfAccInp.value : localStorage.getItem('cf_account_id') || DEFAULT_CF_ACCOUNT).trim();
  var cfTok = (cfTokInp && cfTokInp.value ? cfTokInp.value : localStorage.getItem('cf_api_token') || DEFAULT_CF_TOKEN).trim();
  if (cfAcc) localStorage.setItem('cf_account_id', cfAcc);
  if (cfTok) localStorage.setItem('cf_api_token', cfTok);

  return {
    gemini: (gemInp && gemInp.value ? gemInp.value : (typeof state !== 'undefined' && state.keys && state.keys.gemini) || '').trim(),
    cohere: (cohereInp && cohereInp.value ? cohereInp.value : (typeof state !== 'undefined' && state.keys && (state.keys.cohere || state.keys.groq || state.keys.github)) || '').trim(),
    openrouter: (orInp && orInp.value ? orInp.value : (typeof state !== 'undefined' && state.keys && state.keys.openrouter) || '').trim(),
    cfAccountId: cfAcc,
    cfToken: cfTok
  };
}

function getAISettings() {
  syncAllProvidersUI();
  var selects = Array.from(document.querySelectorAll('select'));
  var sel = selects.find(function (s) {
    return /gemini|cohere|openrouter|cloudflare|github/i.test(s.textContent || '');
  });

  var ai = localStorage.getItem('arab_active_ai') || 'cloudflare';
  if (sel) {
    var optText = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
    var txt = (sel.value + ' ' + optText).toLowerCase();
    if (txt.indexOf('cloudflare') !== -1 || sel.value === '4') ai = 'cloudflare';
    else if (txt.indexOf('gemini') !== -1 || sel.value === '1') ai = 'gemini';
    else if (txt.indexOf('openrouter') !== -1 || txt.indexOf('deepseek') !== -1 || sel.value === '3') ai = 'openrouter';
    else ai = 'cohere';
    localStorage.setItem('arab_active_ai', ai);
  }

  var keys = getAllSavedKeys();
  if (typeof state !== 'undefined') {
    state.activeAI = ai;
    state.keys = Object.assign({}, state.keys || {}, keys, { github: keys.cohere, groq: keys.cohere });
  }
  return { ai: ai, key: ai === 'cloudflare' ? keys.cfToken : (keys[ai] || ''), keys: keys };
}

async function callCloudflareProxy(payload) {
  var r = await fetch('/api/cloudflare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  var d = await r.json();
  if (!r.ok || d.error) {
    throw new Error((d.error && d.error.message) || 'Cloudflare xatosi');
  }
  return d.text || '';
}

async function callGeminiParts(key, parts) {
  var models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  var lastErr = 'Gemini xatosi';
  for (var i = 0; i < models.length; i++) {
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[i] + ':generateContent?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: parts }] })
    });
    var d = await r.json();
    if (r.ok && d.candidates && d.candidates[0] && d.candidates[0].content) {
      return d.candidates[0].content.parts[0].text;
    }
    lastErr = (d.error && d.error.message) || ('Gemini HTTP ' + r.status);
  }
  throw new Error(lastErr);
}

async function askAI(prompt, systemPrompt) {
  var cfg = getAISettings();

  if (cfg.ai === 'cloudflare') {
    if (!cfg.keys.cfAccountId || !cfg.keys.cfToken) {
      throw new Error('Avval Cloudflare Account ID va API Token maydonlarini to‘ldiring');
    }
    var cfMsgs = [];
    if (systemPrompt) cfMsgs.push({ role: 'system', content: systemPrompt });
    cfMsgs.push({ role: 'user', content: prompt });
    return await callCloudflareProxy({
      accountId: cfg.keys.cfAccountId,
      token: cfg.keys.cfToken,
      mode: 'chat',
      messages: cfMsgs
    });
  }

  if (!cfg.key) throw new Error('Avval API kalit maydonini to\'ldiring');

  if (cfg.ai === 'gemini') {
    var full = systemPrompt ? systemPrompt + '\n\n' + prompt : prompt;
    return await callGeminiParts(cfg.key, [{ text: full }]);
  }

  var msgs = [];
  if (systemPrompt) msgs.push({ role: 'system', content: systemPrompt });
  msgs.push({ role: 'user', content: prompt });

  if (cfg.ai === 'cohere') {
    var models = ['command-a-03-2025', 'command-r-plus-08-2024', 'command-r-08-2024'];
    var lastErr = 'Cohere xatosi';
    for (var i = 0; i < models.length; i++) {
      var r2 = await fetch('https://api.cohere.ai/compatibility/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
        body: JSON.stringify({ model: models[i], messages: msgs, temperature: 0.3 })
      });
      var d2 = await r2.json();
      if (r2.ok && d2.choices && d2.choices[0]) {
        return d2.choices[0].message.content;
      }
      lastErr = (d2.error && d2.error.message) || d2.message || ('Cohere HTTP ' + r2.status);
    }
    throw new Error(lastErr);
  }

  var r3 = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + cfg.key,
      'HTTP-Referer': 'https://arab-tili-ilova.vercel.app',
      'X-Title': 'Arab Tili Ilova'
    },
    body: JSON.stringify({ model: 'openrouter/free', messages: msgs })
  });
  var d3 = await r3.json();
  if (!r3.ok) throw new Error((d3.error && d3.error.message) || 'OpenRouter xatosi');
  return d3.choices[0].message.content;
}

function fileToBase64(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () {
      var res = reader.result || '';
      var base64 = res.split(',')[1] || '';
      resolve({ base64: base64, dataUrl: res, mime: file.type || 'application/octet-stream' });
    };
    reader.onerror = function () { reject(new Error('Faylni o\'qib bo\'lmadi')); };
    reader.readAsDataURL(file);
  });
}

async function processMediaWithAI(file, customPrompt) {
  var keys = getAllSavedKeys();
  var info = await fileToBase64(file);
  var isImage = /^image\//i.test(info.mime) || /\.(jpg|jpeg|png|webp)$/i.test(file.name);
  var isAudio = /^audio\//i.test(info.mime) || /\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name);

  if (!isImage && !isAudio) {
    throw new Error('Faqat JPG/PNG rasm yoki MP3/WAV audio yuklang');
  }

  var taskPrompt = customPrompt || (isImage
    ? 'Ushbu rasmdagi barcha matnni hech bir so\'z yoki raqamni tushirib qoldirmay aniq ko\'chirib yoz. Barcha arabcha so\'zlarga to\'liq harakat (tashkil) qo\'y. Agar bu lug\'at sahifasi bo\'lsa o\'zbekcha tarjimasini ham yonida saqla.'
    : 'Ushbu audiodagi arabcha nutqni so\'zma-so\'z tinglab, arab yozuvida to\'liq harakatlar (tashkil) bilan matnga o\'gir. Keyin pastidan aniq o\'zbekcha tarjimasini yoz.');

  if (keys.cfAccountId && keys.cfToken) {
    try {
      if (isAudio) {
        var rawArabic = await callCloudflareProxy({
          accountId: keys.cfAccountId,
          token: keys.cfToken,
          mode: 'audio',
          base64: info.base64
        });
        if (rawArabic) {
          return await callCloudflareProxy({
            accountId: keys.cfAccountId,
            token: keys.cfToken,
            mode: 'chat',
            messages: [{
              role: 'user',
              content: 'Quyidagi audiodan olingan arabcha matnni imlo xatolarini tekshirib, barcha so\'zlarga to\'liq harakat (tashkil) qo\'y va pastidan aniq o\'zbekcha tarjimasini ber:\n\n' + rawArabic
            }]
          });
        }
      } else if (isImage) {
        var visRes = await callCloudflareProxy({
          accountId: keys.cfAccountId,
          token: keys.cfToken,
          mode: 'vision',
          prompt: taskPrompt,
          base64: info.base64
        });
        if (visRes) return visRes;
      }
    } catch (e) {}
  }

  if (isImage && keys.openrouter) {
    var visionModels = [
      'qwen/qwen2.5-vl-72b-instruct:free',
      'google/gemma-3-27b-it:free',
      'meta-llama/llama-3.2-11b-vision-instruct:free'
    ];
    for (var i = 0; i < visionModels.length; i++) {
      try {
        var r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.openrouter,
            'HTTP-Referer': 'https://arab-tili-ilova.vercel.app',
            'X-Title': 'Arab Tili Ilova'
          },
          body: JSON.stringify({
            model: visionModels[i],
            messages: [{
              role: 'user',
              content: [
                { type: 'text', text: taskPrompt },
                { type: 'image_url', image_url: { url: info.dataUrl } }
              ]
            }]
          })
        });
        var d = await r.json();
        if (r.ok && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) {
          return d.choices[0].message.content;
        }
      } catch (e) {}
    }
  }

  if (!keys.gemini) {
    throw new Error('Cloudflare yoki Gemini kalitlarini kiriting');
  }

  var mime = info.mime;
  if (!mime || mime === 'application/octet-stream') {
    mime = isAudio ? 'audio/mp3' : 'image/jpeg';
  }

  return await callGeminiParts(keys.gemini, [
    { text: taskPrompt },
    { inline_data: { mime_type: mime, data: info.base64 } }
  ]);
}

function injectMediaOCRPanel() {
  try {
    if (document.getElementById('mediaOcrBox')) return;
    var mainArea = document.querySelector('main') || document.body;
    if (!mainArea) return;

    var box = document.createElement('div');
    box.id = 'mediaOcrBox';
    box.style.cssText = 'margin:12px 16px;padding:12px 14px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;font-family:sans-serif;';
    box.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between;">' +
        '<strong style="color:#166534;font-size:14px;">📷 JPG rasm / 🎧 MP3 audio → Arabcha matn + Harakat</strong>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          '<input type="file" id="mediaOcrFile" accept="image/*,audio/*,.mp3,.wav,.m4a,.jpg,.jpeg,.png" style="font-size:13px;max-width:210px;" />' +
          '<button type="button" id="mediaOcrBtn" style="background:#15803d;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">Matnga o‘girish</button>' +
          '<button type="button" id="mediaOcrCopy" style="display:none;background:#0369a1;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;">Nusxa olish</button>' +
        '</div>' +
      '</div>' +
      '<div id="mediaOcrStatus" style="margin-top:6px;font-size:12px;color:#15803d;"></div>' +
      '<textarea id="mediaOcrOutput" rows="6" placeholder="Natija shu yerda chiqadi (harakatli arabcha matn + tarjima)..." style="display:none;width:100%;margin-top:8px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;line-height:1.7;box-sizing:border-box;direction:auto;"></textarea>';

    mainArea.insertBefore(box, mainArea.firstChild);

    document.getElementById('mediaOcrBtn').onclick = async function () {
      var fileInp = document.getElementById('mediaOcrFile');
      var statusEl = document.getElementById('mediaOcrStatus');
      var outEl = document.getElementById('mediaOcrOutput');
      var copyBtn = document.getElementById('mediaOcrCopy');

      if (!fileInp.files || !fileInp.files[0]) {
        statusEl.style.color = '#b91c1c';
        statusEl.textContent = 'Avval JPG rasm yoki MP3 audio faylni tanlang.';
        return;
      }

      statusEl.style.color = '#15803d';
      statusEl.textContent = 'AI faylni o‘qib, harakat va tarjima qo‘ymoqda...';
      outEl.style.display = 'none';
      copyBtn.style.display = 'none';

      try {
        var result = await processMediaWithAI(fileInp.files[0]);
        outEl.value = result;
        outEl.style.display = 'block';
        copyBtn.style.display = 'inline-block';
        statusEl.textContent = 'Tayyor! Matnni ko‘chirib dars bo‘limlariga qo‘yishingiz mumkin.';
      } catch (err) {
        statusEl.style.color = '#b91c1c';
        statusEl.textContent = 'Xato: ' + err.message;
      }
    };

    document.getElementById('mediaOcrCopy').onclick = function () {
      var outEl = document.getElementById('mediaOcrOutput');
      outEl.select();
      navigator.clipboard && navigator.clipboard.writeText(outEl.value);
      document.getElementById('mediaOcrStatus').textContent = 'Nusxa olindi!';
    };
  } catch (e) {}
}

// ==========================================
// 4. TINGLASH BO'LIMI (ICHKI MODULLI SKELET)
// ==========================================
(function initTinglashModule() {
  var LESSONS_KEY = 'arab_tl_lessons_v5';
  var SCORES_KEY = 'arab_tl_scores_v5';
  var ACTIVE_KEY = 'arab_tl_active_v5';
  var DB_NAME = 'ArabTiliAudioV5';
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
        return '<div dir="rtl" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:17px;">' +
          '<strong>' + (q + 1) + '.</strong><span>' + (it.before || '') + '</span>' +
          '<input type="text" class="tl-sk-fill-inp-' + idx + '" dir="rtl" placeholder="..." style="padding:5px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:16px;width:150px;text-align:center;" />' +
          '<span>' + (it.after || '') + '</span></div>';
      }).join('');
    } else {
      body = '<textarea id="tlSkDictInput_' + idx + '" dir="rtl" rows="4" placeholder="Audioni tinglab, eshitgan matningizni shu yerga yozing..." style="width:100%;padding:10px;border:1px solid #94a3b8;border-radius:8px;font-size:18px;line-height:1.8;box-sizing:border-box;"></textarea>';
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

    var clrVoc = view.querySelector('#tlSkClearVocabBtn');
    if (clrVoc) clrVoc.onclick = function () {
      var list = getLessons();
      var idx = list.findIndex(function (x) { return x.id === lesson.id; });
      if (idx !== -1) { list[idx].vocab = []; saveLessons(list); renderTinglashSkeleton(); }
    };

    view.querySelector('#tlSkVocabAutoImg').onchange = async function (e) {
      var files = Array.from(e.target.files || []);
      if (!files.length) return;
      var st = view.querySelector('#tlSkVocabStatus');
      st.style.color = '#0369a1';
      try {
        var added = [];
        for (var i = 0; i < files.length; i++) {
          st.textContent = 'AI lug‘at rasmini o‘qimoqda (' + (i + 1) + '/' + files.length + ')...';
          var ocrText = await processMediaWithAI(files[i]);
          var jsonPrompt =
            'Quyidagi matndan dars lug‘atidagi barcha arabcha so‘zlarni (birlik va ko‘plik shakllari bilan, to‘liq harakatli) va o‘zbekcha tarjimasini ajratib, FAQAT sof JSON massiv qaytar:\n' +
            '[{"ar":"طَالِبٌ — طُلَّابٌ","uz":"o‘quvchi — o‘quvchilar"}]\n\nMatn:\n' + ocrText;
          var resp = await askAI(jsonPrompt);
          var arr = extractJsonBlock(resp);
          if (Array.isArray(arr)) added = added.concat(arr);
        }
        var list = getLessons();
        var idx = list.findIndex(function (x) { return x.id === lesson.id; });
        if (idx !== -1 && added.length) {
          list[idx].vocab = (list[idx].vocab || []).concat(added);
          saveLessons(list);
        }
        renderTinglashSkeleton();
      } catch (err) {
        st.style.color = '#b91c1c';
        st.textContent = 'Xato: ' + err.message;
      }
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
        b.textContent = '✓ ' + (file.name || 'audio.mp3');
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
        b.textContent = '✓ ' + file.name;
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

    view.querySelector('#tlSkExAutoImg').onchange = async function (e) {
      var files = Array.from(e.target.files || []);
      if (!files.length) return;
      var st = view.querySelector('#tlSkExBuildStatus');
      st.style.color = '#0369a1';
      try {
        var created = [];
        for (var i = 0; i < files.length; i++) {
          st.textContent = 'AI ' + (i + 1) + '/' + files.length + '-rasmni o‘qib interaktiv mashq tuzmoqda...';
          var ocrText = await processMediaWithAI(files[i]);
          var schemaPrompt =
            'Quyidagi arabcha darslik sahifasidagi barcha mashqlarni tahlil qil va FAQAT sof JSON massiv qaytar (boshqa hech narsa yozma).\n' +
            'Mashq turlari:\n' +
            '- Bo‘sh o‘rin to‘ldirish: {"title":"...","type":"fill","points":20,"items":[{"before":"...","after":"..."}]}\n' +
            '- A/B/C test: {"title":"...","type":"choice","points":20,"items":[{"q":"...","opts":{"A":"...","B":"...","C":"..."}}]}\n' +
            '- To‘g‘ri/Noto‘g‘ri: {"title":"...","type":"tf","points":20,"items":[{"text":"..."}]}\n' +
            '- So‘z banki: {"title":"...","type":"bank","points":20,"bank":["soz1","soz2"],"items":[{"before":"...","after":"..."}]}\n' +
            '- Diktant (اِسْتَمِعْ وَ اكْتُبْ): {"title":"...","type":"dictation","points":20,"items":[]}\n\n' +
            'Barcha arabcha matnlarni to‘liq harakatlari (tashkil) bilan saqla.\n\nSahifa matni:\n' + ocrText;
          var resp = await askAI(schemaPrompt);
          var parsed = extractJsonBlock(resp);
          if (Array.isArray(parsed)) created = created.concat(parsed);
          else if (parsed && typeof parsed === 'object') created.push(parsed);
        }
        var list = getLessons();
        var idx = list.findIndex(function (x) { return x.id === lesson.id; });
        if (idx !== -1 && created.length) {
          list[idx].exercises = (list[idx].exercises || []).concat(created);
          saveLessons(list);
        }
        renderTinglashSkeleton();
      } catch (err) {
        st.style.color = '#b91c1c';
        st.textContent = 'Xato: ' + err.message;
      }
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
          var reply = await askAI(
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

setInterval(function () {
  syncAllProvidersUI();
  injectMediaOCRPanel();
  document.querySelectorAll('span, div, button').forEach(function (el) {
    if (el.children.length === 0 && /^AI:\s*undefined$/i.test((el.textContent || '').trim())) {
      el.textContent = 'AI: Cloudflare';
    }
  });
}, 600);

window.askAI = askAI;
window.processMediaWithAI = processMediaWithAI;
