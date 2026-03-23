export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  
  const { reference } = req.body;
  
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `Give me the exact King James Version (KJV) text for: "${reference}". Reply ONLY with JSON: {"reference":"<ref>","text":"<text>"} or {"error":"not found"}`
      }]
    })
  });

  const data = await response.json();
  const raw = data.content?.[0]?.text?.trim() || '';
  try {
    const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
    res.json(parsed);
  } catch {
    res.json({ error: 'parse error' });
  }
}