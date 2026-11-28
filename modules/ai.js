<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Arab Tili — Shaxsiy O‘quv Ilovasi</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      display: flex;
      min-height: 100vh;
    }
    aside {
      width: 260px;
      background: #ffffff;
      border-right: 1px solid #e2e8f0;
      padding: 16px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex-shrink: 0;
    }
    .brand {
      font-size: 20px;
      font-weight: 800;
      color: #0f766e;
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    aside select, aside button.add-btn {
      width: 100%;
      padding: 9px 11px;
      border-radius: 10px;
      font-size: 14px;
    }
    aside select {
      border: 1px solid #cbd5e1;
      background: #fff;
      color: #0f172a;
      font-weight: 500;
    }
    aside button.add-btn {
      background: #0f766e;
      color: #fff;
      border: none;
      font-weight: 700;
      cursor: pointer;
    }
    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-top: 6px;
    }
    .nav-item {
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 500;
      color: #334155;
      cursor: pointer;
      border: none;
      background: transparent;
      text-align: left;
      transition: background 0.15s;
    }
    .nav-item:hover { background: #f8fafc; }
    .nav-item.active {
      background: #dcfce7;
      color: #0f766e;
      font-weight: 700;
    }
    main {
      flex: 1;
      padding: 14px 18px;
      overflow-y: auto;
    }
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 4px 14px;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 14px;
    }
    .topbar h1 {
      margin: 0;
      font-size: 18px;
      color: #0f172a;
    }
    .ai-badge {
      background: #e0f2fe;
      color: #0369a1;
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 14px;
    }
    .field-label {
      display: block;
      font-size: 13px;
      color: #475569;
      margin: 10px 0 4px;
    }
    .field-input {
      width: 100%;
      padding: 9px 11px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 14px;
      background: #ffffff;
      color: #0f172a;
    }
    .btn-primary {
      background: #0f766e;
      color: #fff;
      border: none;
      padding: 9px 16px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
    }
    .btn-secondary {
      background: #0284c7;
      color: #fff;
      border: none;
      padding: 9px 16px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
    }
    .section-view { display: none; }
    .section-view.active { display: block; }
    @media (max-width: 720px) {
      body { flex-direction: column; }
      aside { width: 100%; border-right: none; border-bottom: 1px solid #e2e8f0; }
      .nav-list { flex-direction: row; flex-wrap: wrap; }
    }
  </style>
</head>
<body>
  <aside>
    <div class="brand">📚 Arab Tili</div>
    <select id="bookSelect">
      <option value="Miftahul A'rob">Miftahul A'rob</option>
      <option value="Bosqichli Arab Tili">Bosqichli Arab Tili</option>
      <option value="Mabdaul Qiroat">Mabdaul Qiroat</option>
    </select>
    <select id="lessonSelect">
      <option value="1-dars">1-dars</option>
      <option value="2-dars">2-dars</option>
      <option value="3-dars">3-dars</option>
    </select>
    <button type="button" class="add-btn" id="addGlobalLessonBtn">+ Yangi dars</button>

    <div class="nav-list">
      <button type="button" class="nav-item" data-tab="lugat">📖 1. Lug‘at</button>
      <button type="button" class="nav-item" data-tab="tarjima">🔄 2. Tarjima</button>
      <button type="button" class="nav-item" data-tab="mashqlar">✏️ 3. Mashqlar</button>
      <button type="button" class="nav-item" data-tab="tinglash">🎧 4. Tinglash</button>
      <button type="button" class="nav-item" data-tab="gapirish">🎙️ 5. Gapirish</button>
      <button type="button" class="nav-item" data-tab="kitaba">✍️ 6. Kitaba</button>
      <button type="button" class="nav-item" data-tab="grammatika">📐 7. Grammatika</button>
      <button type="button" class="nav-item active" data-tab="sozlamalar">⚙️ Sozlamalar (AI)</button>
    </div>
  </aside>

  <main>
    <div class="topbar">
      <h1 id="pageTitle">Sozlamalar (AI)</h1>
      <span class="ai-badge" id="aiStatusBadge">AI: Cloudflare</span>
    </div>

    <div id="sec-lugat" class="section-view">
      <div class="card">
        <h3>📖 1. Lug‘at</h3>
        <textarea id="vocabWorkText" rows="6" class="field-input" dir="auto" placeholder="Yangi so‘zlarni kiriting..."></textarea>
      </div>
    </div>

    <div id="sec-tarjima" class="section-view">
      <div class="card">
        <h3>🔄 2. Tarjima tekshiruvi</h3>
        <textarea id="transWorkText" rows="6" class="field-input" dir="auto" placeholder="Arabcha matn va o‘zbekcha tarjimangizni yozing..."></textarea>
        <div style="margin-top:10px;">
          <button type="button" class="btn-primary" id="checkTransBtn">AI bilan tarjimani tekshirish</button>
        </div>
        <div id="transFeedback" style="margin-top:10px;white-space:pre-wrap;line-height:1.7;"></div>
      </div>
    </div>

    <div id="sec-mashqlar" class="section-view">
      <div class="card">
        <h3>✏️ 3. Mashqlar</h3>
        <textarea id="exWorkText" rows="6" class="field-input" dir="auto" placeholder="Mashq matni va javoblaringizni yozing..."></textarea>
        <div style="margin-top:10px;">
          <button type="button" class="btn-primary" id="checkExBtn">AI bilan tekshirish</button>
        </div>
        <div id="exFeedback" style="margin-top:10px;white-space:pre-wrap;line-height:1.7;"></div>
      </div>
    </div>

    <div id="sec-tinglash" class="section-view">
      <div class="card">
        <h3>🎧 4. Tinglash</h3>
        <p>Tanlangan dars: <strong id="selectedLessonLabel">1-dars</strong>. Keyingi qadamda bu bo'limni ishga tushiramiz.</p>
      </div>
    </div>

    <div id="sec-gapirish" class="section-view">
      <div class="card">
        <h3>🎙️ 5. Gapirish (Savol-javob)</h3>
        <textarea id="speakWorkText" rows="5" class="field-input" dir="auto" placeholder="Arabcha javobingizni yozing..."></textarea>
        <div style="margin-top:10px;">
          <button type="button" class="btn-primary" id="checkSpeakBtn">AI bilan suhbatni tekshirish</button>
        </div>
        <div id="speakFeedback" style="margin-top:10px;white-space:pre-wrap;line-height:1.7;"></div>
      </div>
    </div>

    <div id="sec-kitaba" class="section-view">
      <div class="card">
        <h3>✍️ 6. Kitaba (Yozish)</h3>
        <textarea id="writeWorkText" rows="6" class="field-input" dir="auto" placeholder="Arabcha insho yoki gaplaringizni yozing..."></textarea>
        <div style="margin-top:10px;">
          <button type="button" class="btn-primary" id="checkWriteBtn">AI bilan imlo va harakatni tekshirish</button>
        </div>
        <div id="writeFeedback" style="margin-top:10px;white-space:pre-wrap;line-height:1.7;"></div>
      </div>
    </div>

    <div id="sec-grammatika" class="section-view">
      <div class="card">
        <h3>📐 7. Grammatika (Nahv va Sarf)</h3>
        <textarea id="gramWorkText" rows="5" class="field-input" dir="auto" placeholder="Tahlil qilinadigan arabcha gapni kiriting..."></textarea>
        <div style="margin-top:10px;">
          <button type="button" class="btn-primary" id="checkGramBtn">AI bilan e’rob va sarf tahlili</button>
        </div>
        <div id="gramFeedback" style="margin-top:10px;white-space:pre-wrap;line-height:1.7;"></div>
      </div>
    </div>

    <div id="sec-sozlamalar" class="section-view active">
      <div class="card" id="aiSettingsCard">
        <h3 style="margin-top:0;">Bepul AI ulanishlari</h3>
        <label class="field-label" id="activeAiLabel">Faol AI tanlash:</label>
        <select id="activeAiSelect" class="field-input">
          <option value="gemini" selected>1. Google Gemini — 2.5 Flash (bepul)</option>
          <option value="cohere">2. Cohere — Command (bepul)</option>
          <option value="openrouter">3. OpenRouter — Free modellar (bepul)</option>
          <option value="cloudflare">4. Cloudflare Workers AI — Llama 3.3 + Audio/JPG (bepul)</option>
        </select>

        <!-- Cloudflare Account ID va API Token shu yerda Gemini'dan yuqoriga joylashadi -->

        <label class="field-label" id="geminiKeyLabel">Gemini API kalit:</label>
        <input type="password" id="geminiKey" class="field-input" placeholder="AIza..." />

        <label class="field-label" id="cohereKeyLabel">Cohere API kalit:</label>
        <input type="password" id="cohereKey" class="field-input" placeholder="Cohere API key..." />

        <label class="field-label" id="openrouterKeyLabel">OpenRouter API kalit:</label>
        <input type="password" id="openrouterKey" class="field-input" placeholder="sk-or-v1-..." />

        <div id="aiActionsRow" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
          <button type="button" class="btn-primary" id="saveKeysBtn">Saqlash</button>
          <button type="button" class="btn-secondary" id="testAiBtn">AI ni tekshirish</button>
        </div>
        <div id="aiTestResult" style="margin-top:12px;padding:12px 14px;border-radius:10px;background:#fef2f2;color:#dc2626;border:1px solid #fecaca;display:none;font-weight:500;line-height:1.55;white-space:pre-wrap;"></div>
      </div>
    </div>
  </main>

  <script src="modules/ai.js?v=131"></script>
  <script>
    var state = {
      activeAI: localStorage.getItem('arab_active_ai') || 'gemini',
      keys: {
        gemini: localStorage.getItem('arab_key_gemini') || '',
        cohere: localStorage.getItem('arab_key_cohere') || '',
        openrouter: localStorage.getItem('arab_key_openrouter') || ''
      }
    };

    function setBoxTone(el, isErr) {
      if (!el) return;
      el.style.display = 'block';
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

    (function initAppShell() {
      var selAi = document.getElementById('activeAiSelect');
      if (selAi && selAi.querySelector('option[value="' + state.activeAI + '"]')) {
        selAi.value = state.activeAI;
      }
      document.getElementById('geminiKey').value = state.keys.gemini;
      document.getElementById('cohereKey').value = state.keys.cohere;
      document.getElementById('openrouterKey').value = state.keys.openrouter;

      document.querySelectorAll('.nav-item').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('.nav-item').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          var tab = btn.getAttribute('data-tab');
          document.getElementById('pageTitle').textContent = btn.textContent.replace(/^[^\w\d]+/, '').trim();
          document.querySelectorAll('.section-view').forEach(function (v) { v.classList.remove('active'); });
          var target = document.getElementById('sec-' + tab);
          if (target) target.classList.add('active');
        });
      });

      document.getElementById('lessonSelect').addEventListener('change', function (e) {
        document.getElementById('selectedLessonLabel').textContent = e.target.value;
      });

      document.getElementById('addGlobalLessonBtn').addEventListener('click', function () {
        var name = prompt('Yangi dars nomini kiriting (masalan: 4-dars):');
        if (!name || !name.trim()) return;
        var opt = document.createElement('option');
        opt.value = name.trim();
        opt.textContent = name.trim();
        var sel = document.getElementById('lessonSelect');
        sel.appendChild(opt);
        sel.value = name.trim();
        document.getElementById('selectedLessonLabel').textContent = name.trim();
      });

      document.getElementById('saveKeysBtn').addEventListener('click', function () {
        var aiVal = document.getElementById('activeAiSelect').value;
        var gVal = document.getElementById('geminiKey').value.trim();
        var cVal = document.getElementById('cohereKey').value.trim();
        var oVal = document.getElementById('openrouterKey').value.trim();

        localStorage.setItem('arab_active_ai', aiVal);
        localStorage.setItem('arab_key_gemini', gVal);
        localStorage.setItem('arab_key_cohere', cVal);
        localStorage.setItem('arab_key_openrouter', oVal);

        var cfAccEl = document.getElementById('cfAccountId');
        var cfTokEl = document.getElementById('cfApiToken');
        if (cfAccEl) localStorage.setItem('cf_account_id', cfAccEl.value.trim());
        if (cfTokEl) localStorage.setItem('cf_api_token', cfTokEl.value.trim());

        state.activeAI = aiVal;
        state.keys.gemini = gVal;
        state.keys.cohere = cVal;
        state.keys.openrouter = oVal;

        var res = document.getElementById('aiTestResult');
        setBoxTone(res, false);
        res.textContent = 'Sozlamalar saqlandi!';
      });

      document.getElementById('testAiBtn').addEventListener('click', async function () {
        var res = document.getElementById('aiTestResult');
        setBoxTone(res, false);
        res.textContent = 'Tekshirilmoqda...';
        try {
          var ans = await window.askAI('Arab tilida qisqa salomlashib, o‘zbekcha tarjimasini yoz (1 qator).');
          setBoxTone(res, false);
          res.textContent = ans;
        } catch (err) {
          setBoxTone(res, true);
          res.textContent = 'Xato: ' + (err && err.message ? err.message : String(err));
        }
      });

      async function bindQuickAI(btnId, inputId, outId, instruction) {
        var btn = document.getElementById(btnId);
        if (!btn) return;
        btn.addEventListener('click', async function () {
          var val = (document.getElementById(inputId).value || '').trim();
          var out = document.getElementById(outId);
          if (!val) { out.style.color = '#dc2626'; out.textContent = 'Avval matn kiriting.'; return; }
          out.style.color = '#15803d';
          out.textContent = 'AI tahlil qilmoqda...';
          try {
            out.style.color = '#15803d';
            out.textContent = await window.askAI(instruction + '\n\n' + val);
          } catch (e) {
            out.style.color = '#dc2626';
            out.textContent = 'Xato: ' + (e && e.message ? e.message : String(e));
          }
        });
      }

      bindQuickAI('checkTransBtn', 'transWorkText', 'transFeedback', 'Quyidagi arabcha matn va tarjimani tekshir, xatolarini tuzatib to‘liq harakatli matn va aniq o‘zbekcha tarjimasini ber:');
      bindQuickAI('checkExBtn', 'exWorkText', 'exFeedback', 'Quyidagi arab tili mashqi javoblarini tekshir va 100 ballik tizimda bahola:');
      bindQuickAI('checkSpeakBtn', 'speakWorkText', 'speakFeedback', 'Talabaning arabcha gapirish javobini tekshir, grammatik xatolarini tuzat va davom etish uchun 1 ta savol ber:');
      bindQuickAI('checkWriteBtn', 'writeWorkText', 'writeFeedback', 'Quyidagi arabcha yozma ishni tekshir, barcha so‘zlarga harakat qo‘y va 100 ballik tizimda bahola:');
      bindQuickAI('checkGramBtn', 'gramWorkText', 'gramFeedback', 'Quyidagi arabcha gapning nahviy (e’rob) va sarfiy tahlilini o‘zbek tilida tushuntir:');
    })();
  </script>
</body>
</html>
