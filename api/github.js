import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();
    const res = await fetch('https://models.inference.ai.azure.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${body.key}`
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o',
        messages: body.messages
      })
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (e) {
    return NextResponse.json({ error: { message: e.message } }, { status: 500 });
  }
}
