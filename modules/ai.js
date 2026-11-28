async function callGemini(model, key, text) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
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
  const key = state.keys[ai];
  if (!key) throw new Error('Avval Sozlamalar bo‘limiga tanlangan AI kalitini kiriting.');

  if (ai === 'gemini') {
    const fullText = (systemPrompt ? systemPrompt + '\n\n' : '') + prompt;
    const statusBox = document.getElementById('aiTestResult');
    const models = ['gemini-3.8-flash', 'gemini-4-hydrogen'];
    let lastErr;

    for (const model of models) {
      if (statusBox) statusBox.textContent = `Ulanmoqda: ${model}...`;
      try {
        return await callGemini(model, key, fullText);
      } catch (e) {
        lastErr = new Error(`${model}: ${e.message}`);
      }
    }
    throw lastErr;
  }

  const isGithub = ai === 'github';
  const url = isGithub
    ? 'https://models.github.ai/inference/chat/completions'
    : 'https://openrouter.ai/api/v1/chat/completions';

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${key}`
  };
  if (!isGithub) {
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
      model: isGithub ? 'openai/gpt-4o-mini' : 'openrouter/free',
      messages
    })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'AI xatosi');
  return data.choices?.[0]?.message?.content || '';
}
