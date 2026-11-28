function getCurrentAISettings() {
  const selectEl =
    document.getElementById('activeAISelect') ||
    document.getElementById('aiProvider') ||
    document.querySelector('select[id*="ai" i], select[name*="ai" i]') ||
    Array.from(document.querySelectorAll('select')).find((s) =>
      /gemini|github|openrouter/i.test(s.textContent || '')
    );

  let ai = (typeof state !== 'undefined' && state.activeAI) || 'github';

  if (selectEl) {
    const val = (selectEl.value || '').toLowerCase();
    const label = (selectEl.options?.[selectEl.selectedIndex]?.text || '').toLowerCase();
    const combined = `${val} ${label}`;

    if (combined.includes('gemini') || combined.includes('google') || val === '1') {
      ai = 'gemini';
    } else if (combined.includes('github') || combined.includes('gpt') || val === '2') {
      ai = 'github';
    } else if (combined.includes('openrouter') || combined.includes('deepseek') || combined.includes('qwen') || val === '3') {
      ai = 'openrouter';
    }
  }

  const inputs = Array.from(document.querySelectorAll('input'));
  const geminiInput =
    document.getElementById('geminiKey') ||
    inputs.find((i) => /aiza|gemini/i.test(`${i.id} ${i.name} ${i.placeholder}`));
  const githubInput =
    document.getElementById('githubKey') ||
    document.getElementById('githubToken') ||
    inputs.find((i) => /ghp_|github_pat|github/i.test(`${i.id} ${i.name} ${i.placeholder}`));
  const openrouterInput =
    document.getElementById('openrouterKey') ||
    inputs.find((i) => /sk-or|openrouter/i.test(`${i.id} ${i.name} ${i.placeholder}`));

  const keys = {
    gemini: (geminiInput?.value || (typeof state !== 'undefined' && state.keys?.gemini) || '').trim(),
    github: (githubInput?.value || (typeof state !== 'undefined' && state.keys?.github) || '').trim(),
    openrouter: (openrouterInput?.value || (typeof state !== 'undefined' && state.keys?.openrouter) || '').trim()
  };

  if (typeof state !== 'undefined') {
    state.activeAI = ai;
    state.keys = { ...(state.keys || {}), ...keys };
  }

  return { ai, key: keys[ai] || '' };
}

async function callGemini(model, key, text) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }]
    })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || `Gemini xatosi (${res.status})`);
  }

  const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!reply) throw new Error("Gemini bo'sh javob qaytardi");
  return reply;
}

async function callOpenRouter(key, messages) {
  const freeModels = [
    'openrouter/free',
    'deepseek/deepseek-chat:free',
    'qwen/qwen-2.5-72b-instruct:free'
  ];

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${key}`,
    'HTTP-Referer': location.origin && location.origin !== 'null' ? location.origin : 'https://arab-tili-ilova.vercel.app',
    'X-Title': 'Arab Tili Ilova'
  };

  let lastErr;
  for (const model of freeModels) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          messages
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || `HTTP ${res.status}`);
      }

      const reply = data.choices?.[0]?.message?.content || '';
      if (!reply) throw new Error("Bo'sh javob qaytdi");
      return reply;
    } catch (e) {
      lastErr = new Error(`${model}: ${e.message}`);
    }
  }
  throw lastErr;
}

async function askAI(prompt, systemPrompt = '') {
  const { ai, key } = getCurrentAISettings();

  if (!key) {
    const names = {
      gemini: 'Gemini API kalit',
      github: 'GitHub Token',
      openrouter: 'OpenRouter API kalit'
    };
    throw new Error(`Avval "${names[ai] || 'API kalit'}" maydonini to'ldiring`);
  }

  if (ai === 'gemini') {
    const fullText = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    const statusBar = document.getElementById('aiTestResults');
    const models = ['gemini-3.8-flash', 'gemini-3.8-flash-lite'];
    const errors = [];

    for (const model of models) {
      if (statusBar) statusBar.textContent = `Ulanmoqda: ${model}...`;
      try {
        return await callGemini(model, key, fullText);
      } catch (e) {
        errors.push(`${model}: ${e.message}`);
      }
    }
    throw new Error(errors.join(' | '));
  }

  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: prompt });

  if (ai === 'openrouter') {
    return await callOpenRouter(key, messages);
  }

  // GitHub Models (GPT-4o)
  const isLocal =
    location.protocol === 'file:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1';
  const url = isLocal
    ? 'https://models.github.ai/inference/chat/completions'
    : '/api/github';

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`
    },
    body: JSON.stringify({
      key,
      model: 'openai/gpt-4o',
      messages
    })
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (_) {
    throw new Error(`Server kutilmagan javob qaytardi (${res.status}): ${text.slice(0, 100)}`);
  }

  if (!res.ok) {
    throw new Error(data.error?.message || data.message || `GitHub xatosi (${res.status})`);
  }

  const reply = data.choices?.[0]?.message?.content || data.reply || '';
  if (!reply) throw new Error("GitHub AI bo'sh javob qaytardi");
  return reply;
}
