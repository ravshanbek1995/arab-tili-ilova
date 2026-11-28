function getCurrentAISettings() {
  const selectEl =
    document.getElementById('activeAISelect') ||
    document.getElementById('aiProvider') ||
    document.querySelector('select[id*="ai" i], select[name*="ai" i]') ||
    Array.from(document.querySelectorAll('select')).find((s) =>
      /gemini|github|groq|openrouter/i.test(s.textContent || '')
    );

  let ai = (typeof state !== 'undefined' && state.activeAI) || 'groq';
  if (ai === 'github') ai = 'groq';

  if (selectEl) {
    const val = (selectEl.value || '').toLowerCase();
    const label = (selectEl.options?.[selectEl.selectedIndex]?.text || '').toLowerCase();
    const combined = `${val} ${label}`;

    if (combined.includes('gemini') || combined.includes('google') || val === '1') {
      ai = 'gemini';
    } else if (
      combined.includes('groq') ||
      combined.includes('llama') ||
      combined.includes('github') ||
      combined.includes('gpt') ||
      val === '2'
    ) {
      ai = 'groq';
    } else if (
      combined.includes('openrouter') ||
      combined.includes('deepseek') ||
      combined.includes('qwen') ||
      val === '3'
    ) {
      ai = 'openrouter';
    }
  }

  const inputs = Array.from(document.querySelectorAll('input'));
  const geminiInput =
    document.getElementById('geminiKey') ||
    inputs.find((i) => /aiza|gemini/i.test(`${i.id} ${i.name} ${i.placeholder}`));
  const groqInput =
    document.getElementById('groqKey') ||
    document.getElementById('githubKey') ||
    document.getElementById('githubToken') ||
    inputs.find((i) => /gsk_|groq|ghp_|github_pat|github/i.test(`${i.id} ${i.name} ${i.placeholder}`));
  const openrouterInput =
    document.getElementById('openrouterKey') ||
    inputs.find((i) => /sk-or|openrouter/i.test(`${i.id} ${i.name} ${i.placeholder}`));

  const keys = {
    gemini: (geminiInput?.value || (typeof state !== 'undefined' && state.keys?.gemini) || '').trim(),
    groq: (
      groqInput?.value ||
      (typeof state !== 'undefined' && (state.keys?.groq || state.keys?.github)) ||
      ''
    ).trim(),
    openrouter: (openrouterInput?.value || (typeof state !== 'undefined' && state.keys?.openrouter) || '').trim()
  };

  if (typeof state !== 'undefined') {
    state.activeAI = ai;
    state.keys = { ...(state.keys || {}), ...keys, github: keys.groq };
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

async function callGroq(key, messages) {
  const models = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
  let lastErr;

  for (const model of models) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 1500,
          messages
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || `Groq xatosi (${res.status})`);
      }

      const reply = data.choices?.[0]?.message?.content || '';
      if (!reply) throw new Error("Groq bo'sh javob qaytardi");
      return reply;
    } catch (e) {
      lastErr = new Error(`${model}: ${e.message}`);
    }
  }
  throw lastErr;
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

async function askAI(prompt,
