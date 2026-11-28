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
    const finalKey = (
      key ||
      token ||
      githubToken ||
      apiKey ||
      authHeader ||
      process.env.GITHUB_TOKEN ||
      ''
    ).trim();

    if (!finalKey) {
      return res.status(400).json({ error: { message: 'GitHub Token yuborilmadi' } });
    }

    const safeMessages =
      Array.isArray(messages) && messages.length > 0
        ? messages
        : [{ role: 'user', content: 'Salom' }];

    const targetModel = model
      ? (model.includes('/') ? model : `openai/${model}`)
      : 'openai/gpt-4o';

    const upstream = await fetch('https://models.github.ai/inference/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${finalKey}`
      },
      body: JSON.stringify({
        model: targetModel,
        messages: safeMessages
      })
    });

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (_) {
      return res.status(502).json({
        error: { message: `Server javobi (${upstream.status}): ${text.slice(0, 120)}` }
      });
    }

    if (!upstream.ok || data?.error) {
      const realMessage =
        data?.error?.message ||
        (typeof data?.error === 'string' ? data.error : null) ||
        data?.message ||
        `GitHub API xatosi (${upstream.status})`;

      return res.status(upstream.ok ? 502 : upstream.status).json({
        error: { message: realMessage }
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    const detail = err.cause?.message ? ` (${err.cause.message})` : '';
    return res.status(500).json({
      error: { message: `${err.message || 'Server xatosi'}${detail}` }
    });
  }
}
