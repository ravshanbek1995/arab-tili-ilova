function replaceGitHubWithGroqUI() {
  // 1. Tanlash ro'yxati (select) ichidagi 2-variantni o'zgartirish
  document.querySelectorAll('select option').forEach((opt) => {
    if (/github|gpt-4o/i.test(opt.textContent || '')) {
      opt.textContent = '2. Groq — Llama 3.3 + Audio (bepul)';
    }
  });

  // 2. "GitHub Token:" yozuvini "Groq API kalit:" ga almashtirish
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    if (/github\s*token/i.test(node.nodeValue)) {
      node.nodeValue = node.nodeValue.replace(/github\s*token\s*:?/gi, 'Groq API kalit:');
    } else if (/ai:\s*github/i.test(node.nodeValue)) {
      node.nodeValue = node.nodeValue.replace(/ai:\s*github.*/gi, 'AI: Groq');
    }
  }

  // 3. Input placeholder va atributlarini Groq'ga moslash
  document.querySelectorAll('input').forEach((inp) => {
    const meta = `${inp.id} ${inp.name} ${inp.placeholder}`;
    if (/ghp_|github/i.test(meta)) {
      inp.placeholder = 'gsk_...';
    }
  });
}

// Sahifa ochilganda va har bir bo'limga o'tilganda avtomatik ishga tushirish
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', replaceGitHubWithGroqUI);
} else {
  replaceGitHubWithGroqUI();
}

const uiObserver = new MutationObserver(() => replaceGitHubWithGroqUI());
if (document.body) {
  uiObserver.observe(document.body, { childList: true, subtree: true });
} else {
  document.addEventListener('DOMContentLoaded', () => {
    uiObserver.observe(document.body, { childList: true, subtree: true });
  });
}

function getCurrentAISettings() {
  replaceGitHubWithGroqUI();

  const selectEl =
    document.getElementById('activeAISelect') ||
    document.getElementById('aiProvider') ||
    document.querySelector('select[id*="ai" i], select[name*="ai" i]') ||
    Array.from(document.querySelectorAll('select')).find((s) =>
      /gemini|groq|github|openrouter/i.test(s.textContent || '')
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
    inputs.find((i) => /gsk_|groq|github/i.test(`${i.id} ${i.name} ${i.placeholder}`));
  const openrouterInput =
    document.getElementById('openrouterKey') ||
    inputs.find((i) => /sk-or|openrouter/i.test(`${i.id} ${i.name} ${i.placeholder}`));

  const groqVal = (
    groqInput?.value ||
    (typeof state !== 'undefined' && (state.keys?.groq || state.keys?.github)) ||
    ''
  ).trim();

  const keys = {
    gemini: (geminiInput?.value || (typeof state !== 'undefined' && state.keys?.gemini) || '').trim(),
    groq: groqVal,
    github: groqVal,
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
          messages,
          temperature: 0.3,
          max_tokens: 2048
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

async function transcribeAudioWithGroq(audioFile, language = 'ar') {
  const { key } = getCurrentAISettings();
  const groqKey =
    key && key.startsWith('gsk_')
      ? key
      : (typeof state !== 'undefined' && (state.keys?.groq || state.keys?.github)) || '';

  if (!groqKey) {
    throw new Error('Audio matnga o‘girish uchun avval Groq API kalitini kiriting');
  }

  const formData = new FormData();
  formData.append('file', audioFile);
  formData.append('model', 'whisper-large-v3');
  if (language) formData.append('language', language);

  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${groqKey}`
    },
    body: formData
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || `Groq Whisper xatosi (${res.status})`);
  }
  return data.text || '';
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
      groq: 'Groq API kalit',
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

  if (ai === 'groq') {
    return await callGroq(key, messages);
  }

  return await callOpenRouter(key, messages);
}
