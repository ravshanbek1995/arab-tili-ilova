var DEFAULT_CF_ACCOUNT = 'e99cebbde4f53e5e1c626b185c06fea8';
var DEFAULT_CF_TOKEN = 'cfut_j8HnwzRI4Gbtj3Sz9bR0iuw3Ftj6b3kuBl1sXP0c32acb92a';

function getAllSavedKeys() {
  var gEl = document.getElementById('geminiKey');
  var cEl = document.getElementById('cohereKey');
  var oEl = document.getElementById('openrouterKey');
  var cfAccEl = document.getElementById('cfAccountId');
  var cfTokEl = document.getElementById('cfApiToken');

  var gemini = ((gEl && gEl.value) || localStorage.getItem('arab_key_gemini') || (typeof state !== 'undefined' && state.keys && state.keys.gemini) || '').trim();
  var cohere = ((cEl && cEl.value) || localStorage.getItem('arab_key_cohere') || (typeof state !== 'undefined' && state.keys && state.keys.cohere) || '').trim();
  var openrouter = ((oEl && oEl.value) || localStorage.getItem('arab_key_openrouter') || (typeof state !== 'undefined' && state.keys && state.keys.openrouter) || '').trim();
  var cfAccountId = ((cfAccEl && cfAccEl.value) || localStorage.getItem('cf_account_id') || DEFAULT_CF_ACCOUNT).trim();
  var cfToken = ((cfTokEl && cfTokEl.value) || localStorage.getItem('cf_api_token') || DEFAULT_CF_TOKEN).trim();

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
  var sel = document.getElementById('activeAiSelect');
  var ai = (sel && sel.value) || localStorage.getItem('arab_active_ai') || 'gemini';
  localStorage.setItem('arab_active_ai', ai);

  var keys = getAllSavedKeys();
  if (typeof state !== 'undefined') {
    state.activeAI = ai;
    state.keys = keys;
  }

  var badge = document.getElementById('aiStatusBadge');
  var names = { gemini: 'AI: Gemini', cohere: 'AI: Cohere', openrouter: 'AI: OpenRouter', cloudflare: 'AI: Cloudflare' };
  if (badge) badge.textContent = names[ai] || 'AI: Gemini';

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
  var keys = getAllSavedKeys();
  var info = await fileToBase64(file);
  var isImage = /^image\//i.test(info.mime) || /\.(jpg|jpeg|png|webp)$/i.test(file.name);
  var isAudio = /^audio\//i.test(info.mime) || /\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name);

  if (!isImage && !isAudio) {
    throw new Error('Faqat JPG/PNG rasm yoki MP3/WAV audio yuklang');
  }

  var taskPrompt = customPrompt || (isImage
    ? 'Ushbu rasmdagi arabcha matnni aniq ko‘chirib yoz, barcha so‘zlarga harakat (tashkil) qo‘y va pastidan o‘zbekcha tarjimasini ber.'
    : 'Ushbu audiodagi arabcha nutqni harakatlar bilan matnga o‘gir va pastidan o‘zbekcha tarjimasini yoz.');

  if (keys.gemini) {
    var mime = info.mime;
    if (!mime || mime === 'application/octet-stream') {
      mime = isAudio ? 'audio/mp3' : 'image/jpeg';
    }
    return await callGeminiParts(keys.gemini, [
      { text: taskPrompt },
      { inline_data: { mime_type: mime, data: info.base64 } }
    ]);
  }

  if (keys.cfAccountId && keys.cfToken) {
    if (isAudio) {
      var rawAr = await callCloudflareProxy({
        accountId: keys.cfAccountId,
        token: keys.cfToken,
        mode: 'audio',
        base64: info.base64
      });
      return await askAI('Quyidagi arabcha matnga harakat qo‘y va o‘zbekcha tarjimasini ber:\n\n' + rawAr);
    }
    return await callCloudflareProxy({
      accountId: keys.cfAccountId,
      token: keys.cfToken,
      mode: 'vision',
      prompt: taskPrompt,
      base64: info.base64
    });
  }

  throw new Error('Rasm yoki audio o‘qish uchun Gemini yoki Cloudflare kalitini kiriting');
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
        statusEl.textContent = 'Tayyor!';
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

setInterval(function () {
  injectMediaOCRPanel();
  getAISettings();
}, 800);

window.askAI = askAI;
window.processMediaWithAI = processMediaWithAI;
