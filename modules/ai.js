var DEFAULT_CF_ACCOUNT = 'e99cebbde4f53e5e1c626b185c06fea8';
var DEFAULT_CF_TOKEN = 'cfut_j8HnwzRI4Gbtj3Sz9bR0iuw3Ftj6b3kuBl1sXP0c32acb92a';

var ORDERED_PROVIDERS = [
  { value: 'cloudflare', label: 'Cloudflars Ai', badge: 'AI: Cloudflars Ai' },
  { value: 'gemini', label: 'Gemini Ai', badge: 'AI: Gemini Ai' },
  { value: 'cohere', label: 'Cohere Ai', badge: 'AI: Cohere Ai' },
  { value: 'openrouter', label: 'OpenRouter Ai', badge: 'AI: OpenRouter Ai' }
];

var GEMINI_TEST_MODELS = [
  'gemini-3.8-flash',
  'gemini-4-hydro'
];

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
    el.style.setProperty('background', '#fef2f2', 'important');
    el.style.setProperty('background-color', '#fef2f2', 'important');
    el.style.setProperty('color', '#dc2626', 'important');
    el.style.setProperty('border', '1px solid #fecaca', 'important');
  } else {
    el.style.setProperty('background', '#f0fdf4', 'important');
    el.style.setProperty('background-color', '#f0fdf4', 'important');
    el.style.setProperty('color', '#15803d', 'important');
    el.style.setProperty('border', '1px solid #bbf7d0', 'important');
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

function isOrderedSelectCorrect(sel) {
  if (!sel || sel.options.length !== ORDERED_PROVIDERS.length) return false;
  for (var i = 0; i < ORDERED_PROVIDERS.length; i++) {
    var opt = sel.options[i];
    if (!opt || opt.value !== ORDERED_PROVIDERS[i].value || opt.textContent !== ORDERED_PROVIDERS[i].label) {
      return false;
    }
  }
  return true;
}

function rebuildSelectInOrder(sel, preferredValue) {
  var currentVal = preferredValue || sel.value || localStorage.getItem('arab_active_ai') || 'cloudflare';
  sel.innerHTML = '';
  ORDERED_PROVIDERS.forEach(function (item) {
    var opt = document.createElement('option');
    opt.value = item.value;
    opt.textContent = item.label;
    sel.appendChild(opt);
  });
  if (sel.querySelector('option[value="' + currentVal + '"]')) {
    sel.value = currentVal;
  } else {
    sel.value = 'cloudflare';
  }
  localStorage.setItem('arab_active_ai', sel.value);
}

function syncBadgeForProvider(aiValue) {
  var badge = document.getElementById('aiStatusBadge');
  if (!badge) return;
  var found = ORDERED_PROVIDERS.find(function (p) { return p.value === aiValue; });
  badge.textContent = found ? found.badge : 'AI: Cloudflars Ai';
}

function cleanupDuplicateCfWraps() {
  document.querySelectorAll('#cfSettingsWrap').forEach(function (el) {
    el.remove();
  });
}

function syncAllProvidersUI() {
  try {
    cleanupDuplicateCfWraps();
    var keys = recoverAllKeys();

    var selects = Array.from(document.querySelectorAll('select'));
    var sel = selects.find(function (s) {
      return s.id === 'activeAiSelect' || /gemini|cohere|openrouter|cloudflare|cloudflars|github/i.test(s.textContent || '');
    });

    if (sel && document.activeElement !== sel) {
      var savedAi = localStorage.getItem('arab_active_ai') || 'cloudflare';
      if (!_aiSelectPrepared || !isOrderedSelectCorrect(sel)) {
        rebuildSelectInOrder(sel, savedAi);
        _aiSelectPrepared = true;
      }

      if (!sel.dataset.listenerAttached) {
        sel.addEventListener('change', function () {
          localStorage.setItem('arab_active_ai', sel.value);
          syncBadgeForProvider(sel.value);
        });
        sel.dataset.listenerAttached = '1';
      }
      syncBadgeForProvider(sel.value);
    }

    var inputs = Array.from(document.querySelectorAll('input'));
    var cfAccInp = document.getElementById('cfAccountId');
    var cfTokInp = document.getElementById('cfApiToken');
    var gemInp = document.getElementById('geminiKey') || inputs.find(function (i) { return /gemini/i.test(i.id + i.name + i.placeholder); });
    var cohInp = document.getElementById('cohereKey') || inputs.find(function (i) { return /cohere/i.test(i.id + i.name + i.placeholder); });
    var orInp = document.getElementById('openrouterKey') || inputs.find(function (i) { return /sk-or|openrouter/i.test(i.id + i.name + i.placeholder); });

    if (cfAccInp && document.activeElement !== cfAccInp && !cfAccInp.value && keys.cfAccountId) {
      cfAccInp.value = keys.cfAccountId;
    }
    if (cfTokInp && document.activeElement !== cfTokInp) {
      cfTokInp.type = 'password';
      if (!cfTokInp.value && keys.cfToken) cfTokInp.value = keys.cfToken;
    }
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

    var card = document.getElementById('aiSettingsCard');
    var aiLabel = document.getElementById('activeAiLabel');
    var cfAccLabel = document.getElementById('cfAccountIdLabel');
    var cfTokLabel = document.getElementById('cfApiTokenLabel');
    var gemLabel = document.getElementById('geminiKeyLabel');
    var cohLabel = document.getElementById('cohereKeyLabel');
    var orLabel = document.getElementById('openrouterKeyLabel');
    var actionsRow = document.getElementById('aiActionsRow');
    var resBox = document.getElementById('aiTestResult');

    if (card) {
      if (aiLabel) card.appendChild(aiLabel);
      if (sel) card.appendChild(sel);

      if (cfAccLabel) card.appendChild(cfAccLabel);
      if (cfAccInp) card.appendChild(cfAccInp);
      if (cfTokLabel) card.appendChild(cfTokLabel);
      if (cfTokInp) card.appendChild(cfTokInp);

      if (gemLabel) card.appendChild(gemLabel);
      if (gemInp) card.appendChild(gemInp);

      if (cohLabel) card.appendChild(cohLabel);
      if (cohInp) card.appendChild(cohInp);

      if (orLabel) card.appendChild(orLabel);
      if (orInp) card.appendChild(orInp);

      if (actionsRow) card.appendChild(actionsRow);
      if (resBox) card.appendChild(resBox);
    }

    if (cfAccInp && !cfAccInp.dataset.bound) {
      cfAccInp.dataset.bound = '1';
      cfAccInp.addEventListener('input', function () { localStorage.setItem('cf_account_id', cfAccInp.value.trim()); });
    }
    if (cfTokInp && !cfTokInp.dataset.bound) {
      cfTokInp.dataset.bound = '1';
      cfTokInp.addEventListener('input', function () { localStorage.setItem('cf_api_token', cfTokInp.value.trim()); });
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
    return s.id === 'activeAiSelect' || /gemini|cohere|openrouter|cloudflare|cloudflars|github/i.test(s.textContent || '');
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
  var lines = [];
  for (var i = 0; i < GEMINI_TEST_MODELS.length; i++) {
    var modelName = GEMINI_TEST_MODELS[i];
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + modelName + ':generateContent?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: parts }] })
    });
    var d = await r.json();
    if (r.ok && d.candidates && d.candidates[0] && d.candidates[0].content) {
      return modelName + ': ' + d.candidates[0].content.parts[0].text;
    }
    var msg = (d.error && d.error.message) || ('HTTP ' + r.status);
    lines.push(modelName + ': ' + msg);
  }
  throw new Error(lines.join('\n\n'));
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

function runInitialSetup() {
  syncAllProvidersUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runInitialSetup);
} else {
  runInitialSetup();
}

setTimeout(runInitialSetup, 800);

window.askAI = askAI;
window.processMediaWithAI = processMediaWithAI;
