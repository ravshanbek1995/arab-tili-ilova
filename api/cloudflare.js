export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Faqat POST so‘rovi qabul qilinadi' } });
  }

  try {
    let body = req.body;
    if (!body) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const raw = Buffer.concat(chunks).toString('utf8');
      body = raw ? JSON.parse(raw) : {};
    } else if (typeof body === 'string') {
      body = JSON.parse(body);
    }

    const { accountId, token, mode, messages, prompt, base64 } = body || {};
    const acc = (accountId || '').trim();
    const key = (token || '').trim();

    if (!acc || !key) {
      return res.status(400).json({ error: { message: 'Cloudflare Account ID yoki API Token kiritilmagan' } });
    }

    // 1. Audio (MP3/WAV) -> Matn (Whisper Large v3 Turbo)
    if (mode === 'audio') {
      const url = `https://api.cloudflare.com/client/v4/accounts/${acc}/ai/run/@cf/openai/whisper-large-v3-turbo`;
      const upstream = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ audio: base64, language: 'ar' })
      });
      const data = await upstream.json();
      if (!upstream.ok || data.success === false) {
        const msg = data.errors?.[0]?.message || `Cloudflare Whisper xatosi (${upstream.status})`;
        return res.status(upstream.status || 502).json({ error: { message: msg } });
      }
      return res.status(200).json({ text: data.result?.text || '' });
    }

    // 2. JPG Rasm -> Matn (Llama 3.2 11B Vision)
    if (mode === 'vision') {
      const url = `https://api.cloudflare.com/client/v4/accounts/${acc}/ai/run/@cf/meta/llama-3.2-11b-vision-instruct`;
      const bytes = Array.from(Buffer.from(base64, 'base64'));
      const upstream = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: prompt || 'Extract Arabic text with full harakat and translate to Uzbek.',
          image: bytes,
          max_tokens: 2048
        })
      });
      const data = await upstream.json();
      if (!upstream.ok || data.success === false) {
        const msg = data.errors?.[0]?.message || `Cloudflare Vision xatosi (${upstream.status})`;
        return res.status(upstream.status || 502).json({ error: { message: msg } });
      }
      return res.status(200).json({ text: data.result?.response || '' });
    }

    // 3. Oddiy matn, harakat qo'yish va tarjima (Llama 3.3 70B)
    const url = `https://api.cloudflare.com/client/v4/accounts/${acc}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;
    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: messages || [{ role: 'user', content: prompt || 'Salom' }],
        max_tokens: 2048,
        temperature: 0.3
      })
    });
    const data = await upstream.json();
    if (!upstream.ok || data.success === false) {
      const msg = data.errors?.[0]?.message || `Cloudflare AI xatosi (${upstream.status})`;
      return res.status(upstream.status || 502).json({ error: { message: msg } });
    }
    return res.status(200).json({ text: data.result?.response || '' });
  } catch (err) {
    return res.status(500).json({ error: { message: err.message || 'Server xatosi' } });
  }
}
