export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Faqat POST so‘rovi qabul qilinadi' } });
  }

  try {
    let body = req.body;
    if (!body) {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      body = raw ? JSON.parse(raw) : {};
    } else if (typeof body === 'string') {
      body = JSON.parse(body);
    }

    const { key, token, githubToken, apiKey, messages, model } = body || {};
    const authHeader = req.headers?.authorization?.replace(/^Bearer\s+/i, '');
    const finalKey = (key || token || githubToken || apiKey || authHeader || '').trim();

    if (!finalKey) {
      return res.status(400).json({ error: { message: 'GitHub Token yuborilmadi' } });
    }

    const safeMessages =
      Array.isArray(messages) && messages.length > 0
        ? messages
        : [{ role: 'user', content: 'Salom' }];

    const fullModel = model ? (model.includes('/') ? model : `openai/${model}`) : 'openai/gpt-4o';
    const shortModel = fullModel.replace(/^openai\//i, '');

    const attempts = [
      {
        url: 'https://models.github.ai/inference/chat/completions',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github+json',
          'Authorization': `Bearer ${finalKey}`,
          'User-Agent': 'Arab-Tili-Ilova/1.0',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        payload: { model: fullModel, messages: safeMessages }
      },
      {
        url: 'https://models.inference.ai.azure.com/chat/completions',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${finalKey}`
        },
        payload: { model: shortModel, messages: safeMessages }
      }
    ];

    const diagnostics = [];

    for (const attempt of attempts) {
      try {
        const upstream = await fetch(attempt.url, {
          method: 'POST',
          headers: attempt.headers,
          body: JSON.stringify(attempt.payload)
        });

        const text = await upstream.text();
        let data = null;
        try {
          data = JSON.parse(text);
        } catch (_) {
          const ct = upstream.headers.get('content-type') || 'noma’lum';
          const reqId = upstream.headers.get('x-github-request-id') || '-';
          diagnostics.push(`${attempt.url} -> ${upstream.status} (${ct}, id:${reqId}): "${text.trim().slice(0, 60)}"`);
          continue;
        }

        if (upstream.ok && data?.choices?.[0]?.message?.content) {
          return res.status(200).json(data);
        }

        const errMsg =
          data?.error?.message ||
          (typeof data?.error === 'string' ? data.error : null) ||
          data?.message ||
          `HTTP ${upstream.status}`;
        diagnostics.push(`${attempt.url} -> ${errMsg}`);
      } catch (e) {
        diagnostics.push(`${attempt.url} -> ${e.message}`);
      }
    }

    return res.status(502).json({
      error: { message: diagnostics.join(' | ') }
    });
  } catch (err) {
    return res.status(500).json({ error: { message: err.message || 'Server xatosi' } });
  }
}
