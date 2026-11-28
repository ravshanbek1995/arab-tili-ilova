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

    const upstream = await fetch('https://models.github.ai/inference/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${finalKey}`,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      body: JSON.stringify({
        model: model || 'openai/gpt-4o',
        messages: safeMessages
      })
    });

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (_) {
      data = { error: { message: text || `HTTP xatosi (${upstream.status})` } };
    }

    if (!upstream.ok) {
      const realMessage =
        data?.error?.message ||
        (typeof data?.error === 'string' ? data.error : null) ||
        data?.message ||
        `GitHub xatosi (${upstream.status})`;

      return res.status(upstream.status).json({
        error: { message: realMessage }
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: { message: err.message || 'Ichki server xatosi' } });
  }
}
