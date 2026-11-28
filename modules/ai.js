var DEFAULT_CF_ACCOUNT = 'e99cebbde4f53e5e1c626b185c06fea8';
var DEFAULT_CF_TOKEN = 'cfut_j8HnwzRI4Gbtj3Sz9bR0iuw3Ftj6b3kuBl1sXP0c32acb92a';

var AI_LABELS = {
  gemini: 'AI: Gemini',
  cohere: 'AI: Cohere',
  openrouter: 'AI: OpenRouter',
  cloudflare: 'AI: Cloudflare'
};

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

    if (sel) {
      if (!sel.querySelector('option[value="cloudflare"]')) {
        var opt4 = document.createElement('option');
        opt4.value = 'cloudflare';
        opt4.textContent = '4. Cloudflare Workers AI — Llama 3.3 + Audio/JPG (bepul)';
        sel.appendChild(opt4);
      }
      var savedAi = localStorage.getItem('arab_active_ai');
      if (savedAi && !sel.dataset.syncedOnce) {
        sel.value = savedAi;
        sel.dataset.syncedOnce = '1';
      }
      if (!sel.dataset.listenerAttached) {
        sel.addEventListener('change', function () {
          var chosen = sel.value;
          localStorage.setItem('arab_active_ai', chosen);
          updateAIBadge(chosen);
        });
        sel.dataset.listenerAttached = '1';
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

function updateAIBadge(aiCode) {
  var label = AI_LABELS[aiCode] || 'AI: Gemini';
  var badge = document.getElementById('aiStatusBadge');
  if (badge) badge.textContent = label;
  document.querySelectorAll('span, div, button').forEach(function (el) {
    if (el.children.length === 0 && /^AI:\s*(undefined|Gemini|Cohere|OpenRouter|Cloudflare)$/i.test((el.textContent || '').trim())) {
      el.textContent = label;
    }
  });
}

function getAllSavedKeys() {
  var inputs = Array.from(document.querySelectorAll('input'));
  var gemInp = document.getElementById('geminiKey') || inputs.find(function (i) { return /gemini/i.test(i.id + i.name + i.placeholder); });
  var cohereInp = document.getElementById('cohereKey') || document.getElementById('groqKey') || document.getElementById('githubKey') || document.getElementById('githubToken') || inputs.find(function (i) { return /cohere|gsk_|groq|github/i.test(i.id + i.name + i.placeholder); });
  var orInp = document.getElementById('openrouterKey') || inputs.find(function (i) { return /sk-or|openrouter/i.test(i.id + i.name + i.placeholder); });
  var cfAccInp = document.getElementById('cfAccountId');
  var cfTokInp = document.getElementById('cfApiToken');

  var gemVal = (gemInp && gemInp.value ? gemInp.value : localStorage.getItem('arab_key_gemini') || (typeof state !== 'undefined' && state.keys && state.keys.gemini) || '').trim();
  var cohVal = (cohereInp && cohereInp.value ? cohereInp.value : localStorage.getItem('arab_key_cohere') || (typeof state !== 'undefined' && state.keys && (state.keys.cohere || state.keys.groq || state.keys.github)) || '').trim();
  var orVal = (orInp && orInp.value ? orInp.value : localStorage.getItem('arab_key_openrouter') || (typeof state !== 'undefined' && state.keys && state.keys.openrouter) || '').trim();
  var cfAcc = (cfAccInp && cfAccInp.value ? cfAccInp.value : localStorage.getItem('cf_account_id') || DEFAULT_CF_ACCOUNT).trim();
  var cfTok = (cfTokInp && cfTokInp.value ? cfTokInp.value : localStorage.getItem('cf_api_token') || DEFAULT_CF_TOKEN).trim();

  if (gemVal) localStorage.setItem('arab_key_gemini', gemVal);
  if (cohVal) localStorage.setItem('arab_key_cohere', cohVal);
  if (orVal) localStorage.setItem('arab_key_openrouter', orVal);
  if (cfAcc) localStorage.setItem('cf_account_id', cfAcc);
  if (cfTok) localStorage.setItem('cf_api_token', cfTok);

  return {
    gemini: gemVal,
    cohere: cohVal,
    openrouter: orVal,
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

  var ai = localStorage.getItem('arab_active_ai') || 'gemini';
  if (sel) {
    var optText = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
    var txt = (sel.value + ' ' + optText).toLowerCase();
    if (txt.indexOf('cloudflare') !== -1 || sel.value === '4') ai = 'cloudflare';
    else if (txt.indexOf('openrouter') !== -1 || txt.indexOf('deepseek') !== -1 || sel.value === '3') ai = 'openrouter';
    else if (txt.indexOf('cohere') !== -1 || sel.value === '2') ai = 'cohere';
    else ai = 'gemini';
    localStorage.setItem('arab_active_ai', ai);
  }

  updateAIBadge(ai);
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

async function callOpenRouterVision(orKey, taskPrompt, dataUrl) {
  var visionModels = [
    'qwen/qwen2.5-vl-72b-instruct:free',
    'google/gemma-3-27b-it:free',
    'meta-llama/llama-3.2-11b-vision-instruct:free'
  ];
  var lastErr = 'OpenRouter rasm xatosi';
  for (var i = 0; i < visionModels.length; i++) {
    try {
      var r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + orKey,
          'HTTP-Referer': 'https://arab-tili-ilova.vercel.app',
          'X-Title': 'Arab Tili Ilova'
        },
        body: JSON.stringify({
          model: visionModels[i],
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: taskPrompt },
              { type: 'image_url', image_url: { url: dataUrl } }
            ]
          }]
        })
      });
      var d = await r.json();
      if (r.ok && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) {
        return d.choices[0].message.content;
      }
      lastErr = (d.error && d.error.message) || ('OpenRouter HTTP ' + r.status);
    } catch (e) {
      lastErr = e.message;
    }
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

  if (!cfg.key) throw new Error('Avval tanlangan AI uchun API kalit maydonini to‘ldiring');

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
  var cfg = getAISettings();
  var keys = cfg.keys;
  var info = await fileToBase64(file);
  var isImage = /^image\//i.test(info.mime) || /\.(jpg|jpeg|png|webp)$/i.test(file.name);
  var isAudio = /^audio\//i.test(info.mime) || /\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name);

  if (!isImage && !isAudio) {
    throw new Error('Faqat JPG/PNG rasm yoki MP3/WAV audio yuklang');
  }

  var taskPrompt = customPrompt || (isImage
    ? 'Ushbu rasmdagi barcha matnni hech bir so\'z yoki raqamni tushirib qoldirmay aniq ko\'chirib yoz. Barcha arabcha so\'zlarga to\'liq harakat (tashkil) qo\'y. Agar bu lug\'at sahifasi bo\'lsa o\'zbekcha tarjimasini ham yonida saqla.'
    : 'Ushbu audiodagi arabcha nutqni so\'zma-so\'z tinglab, arab yozuvida to\'liq harakatlar (tashkil) bilan matnga o\'gir. Keyin pastidan aniq o\'zbekcha tarjimasini yoz.');

  var mime = info.mime;
  if (!mime || mime === 'application/octet-stream') {
    mime = isAudio ? 'audio/mp3' : 'image/jpeg';
  }

  // 1. Agar foydalanuvchi GEMINI ni tanlagan bo'lsa -> avval Gemini ishlaydi
  if (cfg.ai === 'gemini') {
    if (!keys.gemini) throw new Error('Gemini API kalitini kiriting');
    return await callGeminiParts(keys.gemini, [
      { text: taskPrompt },
      { inline_data: { mime_type: mime, data: info.base64 } }
    ]);
  }

  // 2. Agar foydalanuvchi OPENROUTER ni tanlagan bo'lsa -> rasm uchun OpenRouter Vision ishlaydi
  if (cfg.ai === 'openrouter') {
    if (isImage) {
      if (!keys.openrouter) throw new Error('OpenRouter API kalitini kiriting');
      return await callOpenRouterVision(keys.openrouter, taskPrompt, info.dataUrl);
    }
    if (keys.gemini) {
      return await callGeminiParts(keys.gemini, [
        { text: taskPrompt },
        { inline_data: { mime_type: mime, data: info.base64 } }
      ]);
    }
  }

  // 3. Agar foydalanuvchi CLOUDFLARE ni tanlagan bo'lsa -> Cloudflare ishlaydi
  if (cfg.ai === 'cloudflare') {
    if (!keys.cfAccountId || !keys.cfToken) {
      throw new Error('Cloudflare Account ID va API Token maydonlarini to‘ldiring');
    }
    if (isAudio) {
      var rawArabic = await callCloudflareProxy({
        accountId: keys.cfAccountId,
        token: keys.cfToken,
        mode: 'audio',
        base64: info.base64
      });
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
    return await callCloudflareProxy({
      accountId: keys.cfAccountId,
      token: keys.cfToken,
      mode: 'vision',
      prompt: taskPrompt,
      base64: info.base64
    });
  }

  // 4. Agar COHERE tanlangan bo'lsa (matnli model): rasm/audio uchun saqlangan Gemini yoki Cloudflare kalitidan foydalanadi
  if (keys.gemini) {
    return await callGeminiParts(keys.gemini, [
      { text: taskPrompt },
      { inline_data: { mime_type: mime, data: info.base64 } }
    ]);
  }
  if (keys.cfAccountId && keys.cfToken) {
    if (isAudio) {
      var rawAr = await callCloudflareProxy({ accountId: keys.cfAccountId, token: keys.cfToken, mode: 'audio', base64: info.base64 });
      return await askAI('Quyidagi arabcha matnga harakat qo‘y va o‘zbekcha tarjimasini ber:\n\n' + rawAr);
    }
    return await callCloudflareProxy({ accountId: keys.cfAccountId, token: keys.cfToken, mode: 'vision', prompt: taskPrompt, base64: info.base64 });
  }
  throw new Error('Rasm yoki audio o‘qish uchun Sozlamalarda Gemini, OpenRouter yoki Cloudflare AI ni tanlang');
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
      statusEl.textContent = 'Tanlangan AI faylni o‘qib, harakat va tarjima qo‘ymoqda...';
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
        if (!db.objectStoreNames.contains(STORE_NAME)) db.cr
