export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { mode, prefs, weekDates, menuStr } = req.body
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' })

  let prompt

  if (mode === 'lista') {
    prompt = `Tengo el siguiente menú semanal:
${menuStr}

Genera una lista de la compra organizada por secciones del supermercado.
Incluye cantidades aproximadas para 1 persona.

Responde SOLO con JSON:
{"categorias":[{"nombre":"Frutas y verduras","items":["2 plátanos","1 bolsa espinacas",...]},{"nombre":"Carnicería","items":[...]},...]}`
  } else {
    const excluidos = prefs?.excluidos || 'ninguno'
    const tipoDieta = prefs?.tipo_dieta || 'mediterránea equilibrada'
    const notas     = prefs?.notas || ''
    const dates     = (weekDates || []).join(', ')

    prompt = `Genera un menú semanal saludable y variado para 5 días (lunes a viernes).

Preferencias:
- Tipo de dieta: ${tipoDieta}
- Alimentos excluidos: ${excluidos}
- Objetivo: pérdida de grasa y mantenimiento muscular
${notas ? `- Notas extra: ${notas}` : ''}

Fechas a cubrir: ${dates}

Responde SOLO con JSON, sin texto adicional:
{
  "YYYY-MM-DD": {
    "desayuno": "descripción concisa (máx 80 chars)",
    "almuerzo": "descripción concisa",
    "merienda": "descripción concisa",
    "cena": "descripción concisa"
  }
}

Sé variado: no repitas el mismo plato en la semana. Comidas realistas y fáciles de preparar.`
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    const data = await response.json()
    if (!response.ok) return res.status(500).json({ error: data.error?.message || 'API error' })

    const text = data.content?.[0]?.text || ''
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return res.status(500).json({ error: 'No JSON in response', raw: text.slice(0, 200) })

    const parsed = JSON.parse(match[0])
    if (mode === 'lista') return res.status(200).json(parsed)
    return res.status(200).json({ menu: parsed })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
