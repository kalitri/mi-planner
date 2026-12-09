export const config = { api: { bodyParser: { sizeLimit: '15mb' } } }

const detectMime = b64 => {
  if (b64.startsWith('/9j/'))    return 'image/jpeg'
  if (b64.startsWith('iVBOR'))   return 'image/png'
  if (b64.startsWith('UklGR'))   return 'image/webp'
  return 'image/jpeg'
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { images } = req.body
  if (!Array.isArray(images) || images.length === 0)
    return res.status(400).json({ error: 'No images provided' })

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured in Vercel env vars' })

  const year = new Date().getFullYear()

  const imageBlocks = images.map(b64 => ({
    type: 'image',
    source: { type: 'base64', media_type: detectMime(b64), data: b64 },
  }))

  const prompt = `Analiza estas capturas de pantalla de la app Mi Fitness de Xiaomi.

Determina el tipo de cada captura y extrae los datos visibles.

TIPOS posibles:
- "bascula": pantalla de medición corporal (peso, composición)
- "entrenamiento": resumen de actividad (carrera, caminata, ciclismo, etc.)
- "desconocido"

BÁSCULA — extrae todos los campos que veas:
weight (kg), bmi, body_fat (%), muscle_mass (%), protein (%), water (%),
visceral_fat (entero), bone_mass (kg), basal_metabolism (kcal),
body_age (años), body_score (0-100),
date (ISO ${year} si no hay año), time (HH:MM)

ENTRENAMIENTO — extrae:
tipo (correr|caminar|bici|gimnasio|natacion|otro),
date (ISO ${year}), started_at (HH:MM),
distancia_km, duracion_min, kcal_activas,
ritmo_medio (formato "M:SS" p.ej. "8:57"),
fc_media (lpm), fc_max (lpm), pasos

REGLAS CRÍTICAS de formato (aplicar ANTES de devolver JSON):
- Decimales con coma "75,50" → 75.5
- Miles con punto "1.553" → 1553
- Ritmo "8'57\\"" → "8:57"
- Fecha "7 sept" → "${year}-09-07", "14 oct" → "${year}-10-14"
- Todos los valores numéricos como números, no strings

Si varias capturas pertenecen a la MISMA medición de báscula
(idéntica fecha y hora en la cabecera), fusiónelas en UN solo resultado
con todos los campos combinados.

Responde ÚNICAMENTE con JSON válido, sin texto adicional:
{"resultados":[{"tipo":"bascula"|"entrenamiento"|"desconocido","campos":{...}}]}`

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 2048,
        messages: [{ role: 'user', content: [...imageBlocks, { type: 'text', text: prompt }] }],
      }),
    })

    const data = await response.json()
    if (!response.ok) return res.status(500).json({ error: data.error?.message || 'Anthropic API error' })

    const text = data.content?.[0]?.text || ''
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return res.status(500).json({ error: 'Respuesta no contiene JSON válido', raw: text.slice(0, 300) })

    const parsed = JSON.parse(match[0])
    return res.status(200).json(parsed)
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
