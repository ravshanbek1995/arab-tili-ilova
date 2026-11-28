function fixGroqUI() {
  try {
    document.querySelectorAll('option').forEach(function (opt) {
      if (/github|gpt-4o|hugging/i.test(opt.textContent)) {
        opt.textContent = '2. Groq — Llama 3.3 + Audio (bepul)';
      }
    });
    document.querySelectorAll('label, div, span, p').forEach(function (el) {
      if (el.children.length === 0 && /github\s*token|hugging\s*face/i.test(el.textContent)) {
        el.textContent = 'Groq API kalit:';
      }
    });
    document.querySelectorAll('input').forEach(function (inp) {
      if (/ghp_|hf_|github|hugging/i.test(inp.id + inp.name + inp.placeholder)) {
        inp.placeholder = 'gsk_...';
      }
    });
  } catch (e) {}
}

setInterval(fixGroqUI, 500);

function getAISettings() {
  fixGroqUI();

  // Aynan AI tanlash ro'yxatini topish (chap menyudagi kitob/dars ro'yxatini emas)
  var selects = Array.from(document.querySelectorAll('select'));
  var sel = selects.find(function (s) {
    return /gemini|groq|openrouter|github/i.test(s.textContent || '');
  });

  var ai = 'groq';
  if (sel) {
    var optText = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
    var txt = (sel.value + ' ' + optText).toLowerCase();
    if (txt.indexOf('gemini') !== -1 || sel.value === '1') ai = 'gemini';
    else if (txt.indexOf('openrouter') !== -1 || txt.indexOf('deepseek') !== -1 || sel.value === '3') ai = 'openrouter';
    else ai = 'groq';
  }

  var inputs = Array.from(document.querySelectorAll('input'));
  var gemInp = document.getElementById('geminiKey') || inputs.find(function (i) { return /gemini/i.test(i.id + i.name + i.placeholder); });
  var groqInp = document.getElementById('groqKey') || document.getElementById('githubKey') || document.getElementById('githubToken') || inputs.find(function (i) { return /gsk_|groq|github/i.test(i.id + i.name + i.placeholder); });
  var orInp = document.getElementById('openrouterKey') || inputs.find(function (i) { return /sk-or|openrouter/i.test(i.id + i.name + i.placeholder); });

  var keys = {
    gemini: (gemInp && gemInp.value ? gemInp.value : (typeof state !== 'undefined' && state.keys && state.keys.gemini) || '').trim(),
    groq: (groqInp && groqInp.value ? groqInp.value : (typeof state !== 'undefined' && state.keys && (state.keys.groq || state.keys.github)) || '').trim(),
    openrouter: (orInp && orInp.value ? orInp.value : (typeof state !== 'undefined' && state.keys && state.keys.openrouter) || '').trim()
  };

  if (typeof state !== 'undefined') {
    state.activeAI = ai;
    state.keys = Object.assign({}, state.keys || {}, keys, { github: keys.groq });
  }
  return { ai: ai, key: keys[ai] || '' };
}

async function askAI(prompt, systemPrompt) {
  var cfg = getAISettings();
  if (!cfg.key) throw new Error('Avval API kalit maydonini to\'ldiring');

  if (cfg.ai === 'gemini') {
    var full = systemPrompt ? systemPrompt + '\n\n' + prompt : prompt;
    var r1 = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=' + encodeURIComponent(cfg.key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: full }] }] })
    });
    var d1 = await r1.json();
    if (!r1.ok) throw new Error((d1.error && d1.error.message) || 'Gemini xatosi');
    return d1.candidates[0].content.parts[0].text;
  }

  var msgs = [];
  if (systemPrompt) msgs.push({ role: 'system', content: systemPrompt });
  msgs.push({ role: 'user', content: prompt });

  if (cfg.ai === 'groq') {
    var r2 = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: msgs, temperature: 0.3 })
    });
    var d2 = await r2.json();
    if (!r2.ok) throw new Error((d2.error && d2.error.message) || 'Groq xatosi');
    return d2.choices[0].message.content;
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

window.askAI = askAI;
