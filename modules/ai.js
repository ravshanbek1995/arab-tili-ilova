async function callGemini(model, key, text) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key.trim()}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }]
    })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Gemini xatosi');
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function askAI(prompt, systemPrompt = '') {
  const ai = state.activeAI;
  const key = (state.keys[ai] || '').trim();
  if (!key) throw new Error("Avval Sozlamalar bo'limidan kalitlarni kiriting");

  if (ai === 'gemini') {
    const fullText = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    const statusBar = document.getElementById('aiTestResults');
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let lastErr;

    for (const model of models) {
      if (statusBar) statusBar.textContent = `Ulanmoqda: ${model}...`;
      try {
        return await callGemini(model, key, fullText);
      } catch (e) {
        lastErr = new Error(`${model}: ${e.message}`);
      }
    }
    throw lastErr;
  }

  const isGitHub = ai === 'github';
  const url = isGitHub
    ? '/api/github'
    : 'https://openrouter.ai/api/v1/chat/completions';

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${key}`
  };

  if (!isGitHub) {
    headers['HTTP-Referer'] = location.origin || 'http://localhost';
    headers['X-Title'] = 'Arab Tili Ilova';
  }

  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: prompt });

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      key,
      model: isGitHub ? 'openai/gpt-4o' : 'openrouter/auto',
      messages
    })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Server xatosi');

  const reply = data.choices?.[0]?.message?.content || data.reply || '';
  if (!reply) {
    throw new Error("AI bo'sh javob qaytardi: " + JSON.stringify(data).slice(0, 120));
  }
  return reply;
}
