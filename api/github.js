module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Faqat POST so‘rovi qabul qilinadi' } });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { key, messages, model } = body;

    if (!key) {
      return res.status(400).json({ error: { message: 'GitHub Token yuborilmadi' } });
    }

    const upstream = await fetch('https://models.github.ai/inference/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'Accept': 'application/vnd.github+json'
      },
      body: JSON.stringify({
        model: model || 'openai/gpt-4o',
        messages
      })
    });

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (_) {
      data = { error: { message: text || `Server xatosi (${upstream.status})` } };
    }

    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: { message: err.message || 'Server xatosi' } });
  }
};
