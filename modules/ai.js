var DEFAULT_CF_ACCOUNT = 'e99cebbde4f53e5e1c626b185c06fea8';
var DEFAULT_CF_TOKEN = 'cfut_j8HnwzRI4Gbtj3Sz9bR0iuw3Ftj6b3kuBl1sXP0c32acb92a';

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

function mountCloudflareInputsOnce() {
  try {
    var keys = recoverAllKeys();
    var gemInp = document.getElementById('geminiKey');
    var gemLabel = document.getElementById('geminiKeyLabel');
    var card = document.getElementById('aiSettingsCard');

    if (gemInp && gemInp.parentElement && !document.getElementById('cfAccountId')) {
      var cfWrap = document.createElement('div');
      cfWrap.id = 'cfSettingsWrap';
      cfWrap.style.cssText = 'margin:10px 0 6px;padding:8px 0 4px;';
      cfWrap.innerHTML =
        '<label style="display:block;font-size:13px;color:#475569;margin-bottom:4px;">Cloudflare Account ID:</label>' +
        '<input type="text" id="cfAccountId" placeholder="32 belgili Account ID..." style="width:100%;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:10px;font-size:14px;background:#ffffff;color:#0f172a;box-sizing:border-box;" />' +
        '<label style="display:block;font-size:13px;color:#475569;margin-bottom:4px;">Cloudflare API Token:</label>' +
        '<input type="password" id="cfApiToken" placeholder="Cloudflare Workers AI Token..." style="width:100%;padding:9px 11px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;background:#ffffff;color:#0f172a;box-sizing:border-box;" />';

      var anchor = gemLabel || gemInp;
      gemInp.parentElement.insertBefore(cfWrap, anchor);

      var accEl = document.getElementById('cfAccountId');
      var tokEl = document.getElementById('cfApiToken');
      accEl.value = keys.cfAccountId;
      tokEl.value = keys.cfToken;

      accEl.addEventListener('input', function () { localStorage.setItem('cf_account_id', accEl.value.trim()); });
      tokEl.addEventListener('input', function () { localStorage.setItem('cf_api_token', tokEl.value.trim()); });
    }

    if (card) {
      var cohLabel = document.getElementById('cohereKeyLabel');
      var cohInp = document.getElementById('cohereKey');
      var orLabel = document.getElementById('openrouterKeyLabel');
      var orInp = document.getElementById('openrouterKey');
      var actionsRow = document.getElementById('aiActionsRow');
      var resBox = document.getElementById('aiTestResult');

      if (cohLabel && cohInp) { card.appendChild(cohLabel); card.appendChild(cohInp); }
      if (orLabel && orInp) { card.appendChild(orLabel); card.appendChild(orInp); }
      if (actionsRow) card.appendChild(actionsRow);
      if (resBox) card.appendChild(resBox);
    }
  } catch (e) {}
}

function getAllSavedKeys() {
  var recovered = recoverAllKeys();
  var gemInp = document.getElementById('geminiKey');
  var cohereInp = document.getElementById('cohereKey');
  var orInp = document.getElementById('openrouterKey');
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
  var sel = document.getElementById('activeAiSelect');
  var ai = (sel && sel.value) || localStorage.getItem('arab_active_ai') || 'cloudflare';
  localStorage.setItem('arab_active_ai', ai);

  var keys = getAllSavedKeys();
  if (typeof state !== 'undefined') {
    state.activeAI = ai;
    state.keys = Object.assign({}, state.keys || {}, keys);
  }
  return { ai: ai, key: ai === 'cloudflare' ? keys.cfToken : (keys[ai] || ''), keys: keys };
}

function extractErrorText(d, status) {
  if (!d) return 'HTTP ' + status;
  if (typeof d.error === 'string' && d.error.trim()) return d.error;
  if (d.error && typeof d.error === 'object' && d.error.message) return d.error.message;
  if (typeof d.message === 'string' && d.message.trim()) return d.message;
  return 'HTTP ' + status;
}

function extractReplyText(d) {
  if (!d) return '';
  if (typeof d.text === 'string' && d.text.trim()) return d.text.trim();
  if (typeof d.response === 'string' && d.response.trim()) return d.response.trim();
  if (typeof d.output_text === 'string' && d.output_text.trim()) return d.output_text.trim();
  if (d.result && typeof d.result.response === 'string' && d.result.response.trim()) return d.result.response.trim();
  if (d.choices && d.choices[0] && d.choices[0].message && typeof d.choices[0].message.content === 'string') {
    return d.choices[0].message.content.trim();
  }
  return '';
}

async function callCloudflareDirect(accountId, token, messages) {
  var url = 'https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(accountId) + '/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  var r = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({ messages: messages })
  });
  var d = await r.json().catch(function () { return null; });
  if (!r.ok || (d && d.success === false) || (d && d.errors && d.errors.length)) {
    var cfErr = (d && d.errors && d.errors[0] && d.errors[0].message) || extractErrorText(d, r.status);
    throw new Error(cfErr);
  }
  var out = extractReplyText(d);
  if (!out) throw new Error('Cloudflare bo‘sh javob qaytardi');
  return out;
}

async function callCloudflareProxy(payload) {
  try {
    var r = await fetch('/api/cloudflare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (r.status === 404) {
      if (payload.mode === 'chat' && payload.messages) {
        return await callCloudflareDirect(payload.accountId, payload.token, payload.messages);
      }
      throw new Error('/api/cloudflare topilmadi (404)');
    }
    var d = await r.json().catch(function () { return null; });
    if (!r.ok || (d && d.error)) {
      throw new Error(extractErrorText(d, r.status));
    }
    var reply = extractReplyText(d);
    if (!reply) throw new Error('Cloudflare bo‘sh javob qaytardi');
    return reply;
  } catch (err) {
    if (payload.mode === 'chat' && payload.messages && /failed to fetch|networkerror|404/i.test(err.message || '')) {
      return await callCloudflareDirect(payload.accountId, payload.token, payload.messages);
    }
    throw err;
  }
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
    var d = await r.json().catch(function () { return null; });
    if (r.ok && d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0]) {
      return d.candidates[0].content.parts[0].text;
    }
    lastErr = extractErrorText(d, r.status);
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
      var d2 = await r2.json().catch(function () { return null; });
      if (r2.ok && d2 && d2.choices && d2.choices[0] && d2.choices[0].message) {
        return d2.choices[0].message.content;
      }
      lastErr = extractErrorText(d2, r2.status);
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
  var d3 = await r3.json().catch(function () { return null; });
  if (!r3.ok) throw new Error(extractErrorText(d3, r3.status));
  return (d3 && d3.choices && d3.choices[0] && d3.choices[0].message && d3.choices[0].message.content) || '';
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

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountCloudflareInputsOnce);
} else {
  mountCloudflareInputsOnce();
}

window.askAI = askAI;
window.processMediaWithAI = processMediaWithAI;
