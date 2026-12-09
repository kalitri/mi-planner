export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { metricas, workouts, menuCompliance, goals } = req.body
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' })

  const fmtMetrica = m =>
    `${m.date}: ${m.weight}kg` +
    (m.body_fat   != null ? ` | grasa ${m.body_fat}%`    : '') +
    (m.muscle_mass!= null ? ` | músculo ${m.muscle_mass}%` : '') +
    (m.body_score != null ? ` | score ${m.body_score}`   : '')

  const fmtWorkout = w => {
    const tipo = w.tipo || 'otro'
    let line = `${w.date}: ${tipo}`
    if (w.distancia_km) line += ` ${w.distancia_km}km`
    if (w.duracion_min) line += ` ${w.duracion_min}min`
    if (w.ritmo_medio)  {
      const m = Math.floor(w.ritmo_medio); const s = Math.round((w.ritmo_medio - m) * 60)
      line += ` ritmo ${m}:${String(s).padStart(2,'0')}/km`
    }
    if (w.kcal_activas) line += ` ${w.kcal_activas}kcal`
    return line
  }

  const metricaLines = (metricas || []).slice(-20).reverse().map(fmtMetrica).join('\n') || 'Sin datos'
  const workoutLines = (workouts || []).slice(-20).reverse().map(fmtWorkout).join('\n') || 'Sin datos'

  const prompt = `Analiza el progreso de salud y fitness de esta persona y genera un resumen de tendencias en español.

MEDICIONES CORPORALES (más recientes primero):
${metricaLines}

ENTRENAMIENTOS (más recientes primero):
${workoutLines}

CUMPLIMIENTO DEL MENÚ últimas semanas: ${menuCompliance != null ? menuCompliance + '%' : 'sin datos'}

OBJETIVOS:
- Peso objetivo: ${goals?.target_weight ? goals.target_weight + ' kg' : 'no fijado'}
- % Grasa objetivo: ${goals?.target_body_fat ? goals.target_body_fat + '%' : 'no fijado'}

Genera un análisis conciso (máx 350 palabras) estructurado así:
1. Tendencia del peso y composición corporal
2. Constancia y rendimiento en entrenamientos
3. Adherencia al plan alimenticio
4. ✅ Lo más positivo del período
5. ⚠️ Principal área de mejora
6. 💡 Recomendación concreta para la próxima semana

Tono: directo, motivador y honesto. Responde solo el análisis en texto plano, sin JSON ni cabeceras markdown.`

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
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    const data = await response.json()
    if (!response.ok) return res.status(500).json({ error: data.error?.message || 'API error' })

    const resumen = data.content?.[0]?.text || ''
    return res.status(200).json({ resumen })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
