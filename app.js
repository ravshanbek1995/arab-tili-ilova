(function () {
  var DEFAULT_CF_ACCOUNT = 'e99cebbde4f53e5e1c626b185c06fea8';
  var DEFAULT_CF_TOKEN = 'cfut_j8HnwzRI4Gbtj3Sz9bR0iuw3Ftj6b3kuBl1sXP0c32acb92a';

  var ORDERED_PROVIDERS = [
    { value: 'cloudflare', label: 'Cloudflare AI', badge: 'AI: Cloudflare AI' },
    { value: 'gemini', label: 'Gemini AI', badge: 'AI: Gemini AI' },
    { value: 'cohere', label: 'Cohere AI', badge: 'AI: Cohere AI' },
    { value: 'openrouter', label: 'OpenRouter AI', badge: 'AI: OpenRouter AI' }
  ];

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

  function showBox(el, text, isErr) {
    if (!el) return;
    el.style.display = 'block';
    el.textContent = text;
    el.style.background = isErr ? '#fef2f2' : '#f0fdf4';
    el.style.color = isErr ? '#dc2626' : '#15803d';
    el.style.border = isErr ? '1px solid #fecaca' : '1px solid #bbf7d0';
  }

  function syncBadge(aiVal) {
    var badge = document.getElementById('aiStatusBadge');
    if (!badge) return;
    var item = ORDERED_PROVIDERS.find(function (p) { return p.value === aiVal; });
    badge.textContent = item ? item.badge : 'AI: Cloudflare AI';
  }

  function getKeysFromUI() {
    var rec = recoverAllKeys();
    return {
      cfAccountId: (document.getElementById('cfAccountId').value || rec.cfAccountId || DEFAULT_CF_ACCOUNT).trim(),
      cfToken: (document.getElementById('cfApiToken').value || rec.cfToken || DEFAULT_CF_TOKEN).trim(),
      gemini: (document.getElementById('geminiKey').value || rec.gemini || '').trim(),
      cohere: (document.getElementById('cohereKey').value || rec.cohere || '').trim(),
      openrouter: (document.getElementById('openrouterKey').value || rec.openrouter || '').trim()
    };
  }

  async function callCloudflareProxy(payload) {
    var r = await fetch('/api/cloudflare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok || d.error) {
      var msg = (d.error && d.error.message) || (typeof d.error === 'string' ? d.error : '') || 'Cloudflare xatosi (' + r.status + ')';
      throw new Error(msg);
    }
    return d.text || d.reply || '';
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
      var d = await r.json().catch(function () { return {}; });
      if (r.ok && d.candidates && d.candidates[0] && d.candidates[0].content) {
        return d.candidates[0].content.parts[0].text;
      }
      lastErr = (d.error && d.error.message) || ('Gemini HTTP ' + r.status);
    }
    throw new Error(lastErr);
  }

  async function askAI(prompt, systemPrompt) {
    var sel = document.getElementById('activeAiSelect');
    var ai = (sel && sel.value) || localStorage.getItem('arab_active_ai') || 'cloudflare';
    var keys = getKeysFromUI();

    if (ai === 'cloudflare') {
      if (!keys.cfAccountId || !keys.cfToken) throw new Error('Cloudflare Account ID va API Token kiriting');
      var cfMsgs = [];
      if (systemPrompt) cfMsgs.push({ role: 'system', content: systemPrompt });
      cfMsgs.push({ role: 'user', content: prompt });
      return await callCloudflareProxy({
        accountId: keys.cfAccountId,
        token: keys.cfToken,
        mode: 'chat',
        messages: cfMsgs
      });
    }

    if (ai === 'gemini') {
      if (!keys.gemini) throw new Error('Gemini API kalitini kiriting');
      var full = systemPrompt ? systemPrompt + '\n\n' + prompt : prompt;
      return await callGeminiParts(keys.gemini, [{ text: full }]);
    }

    var msgs = [];
    if (systemPrompt) msgs.push({ role: 'system', content: systemPrompt });
    msgs.push({ role: 'user', content: prompt });

    if (ai === 'cohere') {
      if (!keys.cohere) throw new Error('Cohere API kalitini kiriting');
      var models = ['command-a-03-2025', 'command-r-plus-08-2024', 'command-r-08-2024'];
      var lastErr = 'Cohere xatosi';
      for (var i = 0; i < models.length; i++) {
        var r2 = await fetch('https://api.cohere.ai/compatibility/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + keys.cohere },
          body: JSON.stringify({ model: models[i], messages: msgs, temperature: 0.3 })
        });
        var d2 = await r2.json().catch(function () { return {}; });
        if (r2.ok && d2.choices && d2.choices[0]) return d2.choices[0].message.content;
        lastErr = (d2.error && d2.error.message) || d2.message || ('Cohere HTTP ' + r2.status);
      }
      throw new Error(lastErr);
    }

    if (!keys.openrouter) throw new Error('OpenRouter API kalitini kiriting');
    var orModels = ['google/gemma-3-27b-it:free', 'meta-llama/llama-3.3-70b-instruct:free', 'openrouter/free'];
    var orErr = 'OpenRouter xatosi';
    for (var j = 0; j < orModels.length; j++) {
      var r3 = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + keys.openrouter,
          'HTTP-Referer': 'https://arab-tili-ilova.vercel.app',
          'X-Title': 'Arab Tili Ilova'
        },
        body: JSON.stringify({ model: orModels[j], messages: msgs })
      });
      var d3 = await r3.json().catch(function () { return {}; });
      if (r3.ok && d3.choices && d3.choices[0] && d3.choices[0].message) {
        var txt = (d3.choices[0].message.content || d3.choices[0].message.reasoning || '').trim();
        if (txt) return txt;
        orErr = 'OpenRouter bo‘sh javob qaytardi';
        continue;
      }
      orErr = (d3.error && d3.error.message) || ('OpenRouter HTTP ' + r3.status);
    }
    throw new Error(orErr);
  }

  window.askAI = askAI;

  // --- Interfeysni ishga tushirish ---
  var keys = recoverAllKeys();
  var selAi = document.getElementById('activeAiSelect');
  var savedAi = localStorage.getItem('arab_active_ai') || 'cloudflare';
  if (selAi) {
    selAi.innerHTML = '';
    ORDERED_PROVIDERS.forEach(function (p) {
      var o = document.createElement('option');
      o.value = p.value;
      o.textContent = p.label;
      selAi.appendChild(o);
    });
    selAi.value = selAi.querySelector('option[value="' + savedAi + '"]') ? savedAi : 'cloudflare';
    syncBadge(selAi.value);
    selAi.onchange = function () {
      localStorage.setItem('arab_active_ai', selAi.value);
      syncBadge(selAi.value);
    };
  }

  document.getElementById('cfAccountId').value = keys.cfAccountId;
  document.getElementById('cfApiToken').value = keys.cfToken;
  document.getElementById('geminiKey').value = keys.gemini;
  document.getElementById('cohereKey').value = keys.cohere;
  document.getElementById('openrouterKey').value = keys.openrouter;

  document.getElementById('saveKeysBtn').onclick = function () {
    var k = getKeysFromUI();
    localStorage.setItem('arab_active_ai', selAi.value);
    localStorage.setItem('cf_account_id', k.cfAccountId);
    localStorage.setItem('cf_api_token', k.cfToken);
    localStorage.setItem('arab_key_gemini', k.gemini);
    localStorage.setItem('arab_key_cohere', k.cohere);
    localStorage.setItem('arab_key_openrouter', k.openrouter);
    syncBadge(selAi.value);
    showBox(document.getElementById('aiTestResult'), 'Sozlamalar saqlandi!', false);
  };

  document.getElementById('testAiBtn').onclick = async function () {
    var resBox = document.getElementById('aiTestResult');
    showBox(resBox, 'Tekshirilmoqda...', false);
    try {
      var ans = await window.askAI('Arab tilida qisqa salomlashib, o‘zbekcha tarjimasini yoz (1 qator).');
      showBox(resBox, ans, false);
    } catch (err) {
      showBox(resBox, 'Xato: ' + (err.message || err), true);
    }
  };

  // --- Chap menyu bo'limlari ---
  var navItems = document.querySelectorAll('.nav-item');
  for (var n = 0; n < navItems.length; n++) {
    navItems[n].onclick = function () {
      for (var k = 0; k < navItems.length; k++) navItems[k].classList.remove('active');
      this.classList.add('active');
      var tab = this.getAttribute('data-tab');
      document.getElementById('pageTitle').textContent = this.textContent.replace(/^[^\w\d]+/, '').trim();
      var views = document.querySelectorAll('.section-view');
      for (var v = 0; v < views.length; v++) views[v].classList.remove('active');
      var target = document.getElementById('sec-' + tab);
      if (target) target.classList.add('active');
    };
  }

  // --- Kitob va Dars boshqaruvi (Modal oyna bilan) ---
  var backdrop = document.getElementById('appModalBackdrop');
  var mTitle = document.getElementById('appModalTitle');
  var mDesc = document.getElementById('appModalDesc');
  var mInput = document.getElementById('appModalInput');
  var mErr = document.getElementById('appModalError');
  var mCancel = document.getElementById('appModalCancel');
  var mConfirm = document.getElementById('appModalConfirm');
  var modalHandler = null;

  function openModal(opts) {
    mTitle.textContent = opts.title || '';
    mErr.style.display = 'none';
    mDesc.style.display = opts.desc ? 'block' : 'none';
    mDesc.textContent = opts.desc || '';
    mInput.style.display = opts.showInput ? 'block' : 'none';
    mInput.value = opts.defaultValue || '';
    mInput.placeholder = opts.placeholder || '';
    mConfirm.textContent = opts.confirmText || 'Saqlash';
    mConfirm.className = opts.isDanger ? 'btn-danger' : 'btn-primary';
    mConfirm.style.display = opts.hideConfirm ? 'none' : 'inline-block';
    mCancel.textContent = opts.cancelText || 'Bekor qilish';
    modalHandler = opts.onConfirm || null;
    backdrop.classList.add('open');
  }

  function closeModal() { backdrop.classList.remove('open'); modalHandler = null; }
  mCancel.onclick = closeModal;
  backdrop.onclick = function (e) { if (e.target === backdrop) closeModal(); };
  mConfirm.onclick = function () {
    if (!modalHandler) { closeModal(); return; }
    var err = modalHandler(mInput.value);
    if (err) { mErr.textContent = err; mErr.style.display = 'block'; }
    else closeModal();
  };

  var bookSel = document.getElementById('bookSelect');
  var lessonSel = document.getElementById('lessonSelect');
  var stored = null;
  try { stored = JSON.parse(localStorage.getItem('arab_books_map') || 'null'); } catch (e) {}
  if (!stored || typeof stored !== 'object' || !Object.keys(stored).length) {
    stored = { "Miftahul A'rob": ['1-dars'], 'Mabdaul Qiroat': ['1-dars'] };
  }

  function saveBooks() {
    localStorage.setItem('arab_books_map', JSON.stringify(stored));
    localStorage.setItem('arab_active_book', bookSel.value);
    localStorage.setItem('arab_active_lesson', lessonSel.value);
    document.getElementById('selectedBookLabel').textContent = bookSel.value;
    document.getElementById('selectedLessonLabel').textContent = lessonSel.value;
  }

  function renderBooks(selBook, prefLesson) {
    bookSel.innerHTML = '';
    Object.keys(stored).forEach(function (b) {
      var o = document.createElement('option');
      o.value = b; o.textContent = b;
      bookSel.appendChild(o);
    });
    bookSel.value = stored[selBook] ? selBook : Object.keys(stored)[0];
    renderLessons(bookSel.value, prefLesson);
  }

  function renderLessons(bName, prefLesson) {
    var list = stored[bName] && stored[bName].length ? stored[bName] : ['1-dars'];
    stored[bName] = list;
    lessonSel.innerHTML = '';
    list.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l; o.textContent = l;
      lessonSel.appendChild(o);
    });
    lessonSel.value = (prefLesson && list.indexOf(prefLesson) !== -1) ? prefLesson : list[0];
    saveBooks();
  }

  renderBooks(localStorage.getItem('arab_active_book') || "Miftahul A'rob", localStorage.getItem('arab_active_lesson'));
  bookSel.onchange = function () { renderLessons(bookSel.value, null); };
  lessonSel.onchange = saveBooks;

  document.getElementById('addGlobalBookBtn').onclick = function () {
    openModal({
      title: 'Yangi kitob qo‘shish', showInput: true, placeholder: "Masalan: Miftahul A'rob", confirmText: 'Qo‘shish',
      onConfirm: function (v) {
        var name = (v || '').trim();
        if (!name) return 'Kitob nomini kiriting!';
        if (!stored[name]) stored[name] = ['1-dars'];
        renderBooks(name, '1-dars');
        return null;
      }
    });
  };

  document.getElementById('editGlobalBookBtn').onclick = function () {
    var oldB = bookSel.value;
    openModal({
      title: 'Kitob nomini tahrirlash', showInput: true, defaultValue: oldB, confirmText: 'Saqlash',
      onConfirm: function (v) {
        var newB = (v || '').trim();
        if (!newB) return 'Kitob nomi bo‘sh bo‘lmasin!';
        if (newB === oldB) return null;
        if (stored[newB]) return 'Bu kitob allaqachon bor!';
        var next = {};
        Object.keys(stored).forEach(function (k) { next[k === oldB ? newB : k] = stored[k]; });
        stored = next;
        renderBooks(newB, lessonSel.value);
        return null;
      }
    });
  };

  document.getElementById('delGlobalBookBtn').onclick = function () {
    if (Object.keys(stored).length <= 1) {
      openModal({ title: 'O‘chirib bo‘lmaydi', desc: 'Kamida bitta kitob qolishi kerak.', hideConfirm: true, cancelText: 'Yopish' });
      return;
    }
    var curB = bookSel.value;
    openModal({
      title: 'Kitobni o‘chirish', desc: '"' + curB + '" kitobini o‘chirmoqchimisiz?', confirmText: 'O‘chirish', isDanger: true,
      onConfirm: function () { delete stored[curB]; renderBooks(Object.keys(stored)[0], null); return null; }
    });
  };

  document.getElementById('addGlobalLessonBtn').onclick = function () {
    var curB = bookSel.value;
    var num = (stored[curB] ? stored[curB].length : 0) + 1;
    openModal({
      title: 'Yangi dars qo‘shish', showInput: true, defaultValue: num + '-dars', confirmText: 'Qo‘shish',
      onConfirm: function (v) {
        var name = (v || '').trim();
        if (!name) return 'Dars nomini kiriting!';
        if (stored[curB].indexOf(name) === -1) stored[curB].push(name);
        renderLessons(curB, name);
        return null;
      }
    });
  };

  document.getElementById('editGlobalLessonBtn').onclick = function () {
    var curB = bookSel.value;
    var oldL = lessonSel.value;
    var idx = stored[curB].indexOf(oldL);
    openModal({
      title: 'Dars nomini tahrirlash', showInput: true, defaultValue: oldL, confirmText: 'Saqlash',
      onConfirm: function (v) {
        var newL = (v || '').trim();
        if (!newL) return 'Dars nomi bo‘sh bo‘lmasin!';
        if (newL === oldL) return null;
        if (stored[curB].indexOf(newL) !== -1) return 'Bu dars allaqachon bor!';
        stored[curB][idx] = newL;
        renderLessons(curB, newL);
        return null;
      }
    });
  };

  document.getElementById('delGlobalLessonBtn').onclick = function () {
    var curB = bookSel.value;
    var curL = lessonSel.value;
    if (stored[curB].length <= 1) {
      openModal({ title: 'O‘chirib bo‘lmaydi', desc: 'Kamida bitta dars qolishi kerak.', hideConfirm: true, cancelText: 'Yopish' });
      return;
    }
    openModal({
      title: 'Darsni o‘chirish', desc: '"' + curL + '" darsini o‘chirmoqchimisiz?', confirmText: 'O‘chirish', isDanger: true,
      onConfirm: function () { stored[curB] = stored[curB].filter(function (x) { return x !== curL; }); renderLessons(curB, stored[curB][0]); return null; }
    });
  };

  // --- Bo'limlardagi AI tugmalari ---
  function bindQuickAI(btnId, inputId, outId, promptPrefix) {
    var btn = document.getElementById(btnId);
    if (!btn) return;
    btn.onclick = async function () {
      var val = document.getElementById(inputId).value.trim();
      var out = document.getElementById(outId);
      if (!val) { out.style.color = '#dc2626'; out.textContent = 'Avval matn kiriting.'; return; }
      out.style.color = '#15803d';
      out.textContent = 'AI tahlil qilmoqda...';
      try { out.textContent = await window.askAI(promptPrefix + '\n\n' + val); }
      catch (e) { out.style.color = '#dc2626'; out.textContent = 'Xato: ' + (e.message || e); }
    };
  }

  bindQuickAI('checkTransBtn', 'transWorkText', 'transFeedback', 'Quyidagi arabcha matn va tarjimani tekshir, xatolarini tuzatib to‘liq harakatli matn va aniq o‘zbekcha tarjimasini ber:');
  bindQuickAI('checkExBtn', 'exWorkText', 'exFeedback', 'Quyidagi arab tili mashqi javoblarini tekshir va 100 ballik tizimda bahola:');
  bindQuickAI('checkSpeakBtn', 'speakWorkText', 'speakFeedback', 'Talabaning arabcha gapirish javobini tekshir, grammatik xatolarini tuzat va davom etish uchun 1 ta savol ber:');
  bindQuickAI('checkWriteBtn', 'writeWorkText', 'writeFeedback', 'Quyidagi arabcha yozma ishni tekshir, barcha so‘zlarga harakat qo‘y va 100 ballik tizimda bahola:');
  bindQuickAI('checkGramBtn', 'gramWorkText', 'gramFeedback', 'Quyidagi arabcha gapning nahviy (e’rob) va sarfiy tahlilini o‘zbek tilida tushuntir:');
})();
