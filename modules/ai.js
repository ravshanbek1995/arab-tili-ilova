var DEFAULT_CF_ACCOUNT = 'e99cebbde4f53e5e1c626b185c06fea8';
var DEFAULT_CF_TOKEN = 'cfut_j8HnwzRI4Gbtj3Sz9bR0iuw3Ftj6b3kuBl1sXP0c32acb92a';

var _aiSelectPrepared = false;

function recoverAllKeys() {
  var found = {
    gemini: localStorage.getItem('arab_key_gemini') || '',
    cohere: localStorage.getItem('arab_key_cohere') || '',
    openrouter: localStorage.getItem('arab_key_openrouter') || '',
    cfAccountId: localStorage.getItem('cf_account_id') || DEFAULT_CF_ACCOUNT,
    cfToken: localStorage.getItem('cf_api_token') || DEFAULT_CF_TOKEN
  };

  function scanVal(val) {
    if (!val) return;
    if (typeof val === 'string') {
      var s = val.trim().replace(/^"|"$/g, '');
      if (!found.gemini && /^AIza[0-9A-Za-z\-_]{15,}$/.test(s)) found.gemini = s;
      else if (!found.openrouter && /^sk-or-[0-9A-Za-z\-_]{15,}$/.test(s)) found.openrouter = s;
      else if (!found.cohere && s.length >= 25 && s.length <= 60 && /^[A-Za-z0-9\-_]+$/.test(s) && !/^(AIza|sk-|cfut_|gsk_|ghp_|e99cebbde4f53e5e1c626b185c06fea8)/.test(s)) {
        found.cohere = s;
      }
      if (s.startsWith('{') || s.startsWith('[')) {
        try { scanVal(JSON.parse(s)); } catch (e) {}
      }
    } else if (typeof val === 'object') {
      Object.keys(val).forEach(function (k) {
        if (/cfaccountid|cf_account/i.test(k) && typeof val[k] === 'string' && val[k].trim()) found.cfAccountId = val[k].trim();
        if (/cftoken|cf_api_token|cf_token/i.test(k) && typeof val[k] === 'string' && val[k].trim()) found.cfToken = val[k].trim();
        scanVal(val[k]);
      });
    }
  }

  for (var i = 0; i < localStorage.length; i++) {
    var k = localStorage.key(i);
    if (k) scanVal(localStorage.getItem(k));
  }

  if (found.gemini) localStorage.setItem('arab_key_gemini', found.gemini);
  if (found.cohere) localStorage.setItem('arab_key_cohere', found.cohere);
  if (found.openrouter) localStorage.setItem('arab_key_openrouter', found.openrouter);
  if (found.cfAccountId) localStorage.setItem('cf_account_id', found.cfAccountId);
  if (found.cfToken) localStorage.setItem('cf_api_token', found.cfToken);

  return found;
}

function applyResultBoxColor(el) {
  if (!el) return;
  var txt = (el.textContent || '').trim();
  if (!txt || /^tekshirilmoqda/i.test(txt)) return;

  el.style.display = 'block';
  var isErr = /^xato\b/i.test(txt) || /exceeded|quota|error|invalid|not found|no longer available/i.test(txt);

  if (isErr) {
    el.style.background = '#fef2f2';
    el.style.color = '#dc2626';
    el.style.border = '1px solid #fecaca';
  } else {
    el.style.background = '#f0fdf4';
    el.style.color = '#15803d';
    el.style.border = '1px solid #bbf7d0';
  }
}

function watchResultBox() {
  var resBox = document.getElementById('aiTestResult');
  if (!resBox || resBox.dataset.observerAttached) return;
  resBox.dataset.observerAttached = '1';
  applyResultBoxColor(resBox);
  if (typeof MutationObserver !== 'undefined') {
    var obs = new MutationObserver(function () { applyResultBoxColor(resBox); });
    obs.observe(resBox, { childList: true, characterData: true, subtree: true });
  }
}

function syncAllProvidersUI() {
  try {
    var keys = recoverAllKeys();

    var selects = Array.from(document.querySelectorAll('select'));
    var sel = selects.find(function (s) {
      return s.id === 'activeAiSelect' || /gemini|cohere|openrouter|cloudflare|github/i.test(s.textContent || '');
    });

    if (sel && document.activeElement !== sel) {
      if (!_aiSelectPrepared) {
        Array.from(sel.options).forEach(function (o) {
          if (o.value === 'cohere' || /github|gpt-4o|groq|hugging/i.test(o.textContent || '')) {
            o.textContent = '2. Cohere — Command (bepul)';
          }
        });
        if (!sel.querySelector('option[value="cloudflare"]')) {
          var opt4 = document.createElement('option');
          opt4.value = 'cloudflare';
          opt4.textContent = '4. Cloudflare Workers AI — Llama 3.3 + Audio/JPG (bepul)';
          sel.appendChild(opt4);
        }
        var savedAi = localStorage.getItem('arab_active_ai') || 'cloudflare';
        if (sel.querySelector('option[value="' + savedAi + '"]')) {
          sel.value = savedAi;
        }
        _aiSelectPrepared = true;
      }

      if (!sel.dataset.listenerAttached) {
        sel.addEventListener('change', function () {
          localStorage.setItem('arab_active_ai', sel.value);
        });
        sel.dataset.listenerAttached = '1';
      }
    }

    var inputs = Array.from(document.querySelectorAll('input'));
    var gemInp = document.getElementById('geminiKey') || inputs.find(function (i) { return /gemini/i.test(i.id + i.name + i.placeholder); });
    var cohInp = document.getElementById('cohereKey') || inputs.find(function (i) { return /cohere/i.test(i.id + i.name + i.placeholder); });
    var orInp = document.getElementById('openrouterKey') || inputs.find(function (i) { return /sk-or|openrouter/i.test(i.id + i.name + i.placeholder); });

    if (gemInp && document.activeElement !== gemInp) {
      gemInp.type = 'password';
      if (!gemInp.value && keys.gemini) gemInp.value = keys.gemini;
    }
    if (cohInp && document.activeElement !== cohInp) {
      cohInp.type = 'password';
      if (!cohInp.value && keys.cohere) cohInp.value = keys.cohere;
    }
    if (orInp && document.activeElement !== orInp) {
      orInp.type = 'password';
      if (!orInp.value && keys.openrouter) orInp.value = keys.openrouter;
    }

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
      accEl.value = keys.cfAccountId;
      tokEl.value = keys.cfToken;

      accEl.addEventListener('input', function () { localStorage.setItem('cf_account_id', accEl.value.trim()); });
      tokEl.addEventListener('input', function () { localStorage.setItem('cf_api_token', tokEl.value.trim()); });
    }

    watchResultBox();
  } catch (e) {}
}

function getAllSavedKeys() {
  var recovered = recoverAllKeys();
  var inputs = Array.from(document.querySelectorAll('input'));
  var gemInp = document.getElementById('geminiKey') || inputs.find(function (i) { return /gemini/i.test(i.id + i.name + i.placeholder); });
  var cohereInp = document.getElementById('cohereKey') || inputs.find(function (i) { return /cohere/i.test(i.id + i.name + i.placeholder); });
  var orInp = document.getElementById('openrouterKey') || inputs.find(function (i) { return /sk-or|openrouter/i.test(i.id + i.name + i.placeholder); });
  var cfAccInp = document.getElementById('cfAccountId');
  var cfTokInp = document.getElementById('cfApiToken');

  var gemini = ((gemInp && gemInp.value) || recovered.gemini || '').trim();
  var cohere = ((cohereInp && cohereInp.value) || recovered.cohere || '').trim();
  var openrouter = ((orInp && orInp.value) || recovered.openrouter || '').trim();
  var cfAccountId = ((cfAccInp && cfAccInp.value) || recovered.cfAccountId || DEFAULT_CF_ACCOUNT).trim();
  var cfToken = ((cfTokInp && cfTokInp.value) || recovered.cfToken || DEFAULT_CF_TOKEN).trim();

  if (gemini) localStorage.setItem('arab_key_gemini', gemini);
  if (cohere) localStorage.setItem('arab_key_cohere', cohere);
  if (openrouter) localStorage.setItem('arab_key_openrouter', openrouter);
  if (cfAccountId) localStorage.setItem('cf_account_id', cfAccountId);
  if (cfToken) localStorage.setItem('cf_api_token', cfToken);

  return {
    gemini: gemini,
    cohere: cohere,
    openrouter: openrouter,
    cfAccountId: cfAccountId,
    cfToken: cfToken
  };
}

function getAISettings() {
  var selects = Array.from(document.querySelectorAll('select'));
  var sel = selects.find(function (s) {
    return s.id === 'activeAiSelect' || /gemini|cohere|openrouter|cloudflare|github/i.test(s.textContent || '');
  });

  var ai = (sel && sel.value) || localStorage.getItem('arab_active_ai') || 'cloudflare';
  localStorage.setItem('arab_active_ai', ai);

  var keys = getAllSavedKeys();
  if (typeof state !== 'undefined') {
    state.activeAI = ai;
    state.keys = Object.assign({}, state.keys || {}, keys);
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
  var models = ['gemini-2.5-flash', 'gemini-3.8-flash', 'gemini-flash-latest'];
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

async function processMediaWithAI(file) {
  var keys = getAllSavedKeys();
  var info = await fileToBase64(file);
  var isImage = /^image\//i.test(info.mime) || /\.(jpg|jpeg|png|webp)$/i.test(file.name);
  var isAudio = /^audio\//i.test(info.mime) || /\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name);

  if (!isImage && !isAudio) {
    throw new Error('Faqat JPG/PNG rasm yoki MP3/WAV audio yuklang');
  }

  var taskPrompt = isImage
    ? 'Ushbu rasmdagi arabcha matnni hech bir so\'zni tushirib qoldirmay aniq ko\'chirib yoz. Barcha arabcha so\'zlarga to\'liq va to\'g\'ri harakat (tashkil) qo\'y. So\'ngra pastidan tabiiy o\'zbek tiliga tarjimasini va asosiy yangi so\'zlar lug\'atini (Ismlar, Fe\'llar, Iboralar) ber.'
    : 'Ushbu audiodagi arabcha nutqni so\'zma-so\'z tinglab, arab yozuvida to\'liq harakatlar (tashkil) bilan matnga o\'gir. Keyin pastidan aniq o\'zbekcha tarjimasini yoz.';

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
        statusEl.style.color = '#dc2626';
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
        statusEl.style.color = '#dc2626';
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

function runInitialSetup() {
  syncAllProvidersUI();
  injectMediaOCRPanel();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runInitialSetup);
} else {
  runInitialSetup();
}

setTimeout(runInitialSetup, 800);

window.askAI = askAI;
window.processMediaWithAI = processMediaWithAI;
