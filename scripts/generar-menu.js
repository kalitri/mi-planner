#!/usr/bin/env node
// Uso: node scripts/generar-menu.js
// Ejecutar cada domingo para rellenar el menú de la semana siguiente.

const fs   = require('fs')
const path = require('path')

// Leer .env.local
const env = {}
fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8')
  .split('\n').forEach(line => {
    const idx = line.indexOf('=')
    if (idx > 0) env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim()
  })

const SUPABASE_URL      = env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY  = env.SUPABASE_SERVICE_ROLE_KEY
const USER_ID           = '30345f3e-002c-40e0-ae0d-f6fd0a71e12c'

// ── MENÚ DE LA SEMANA ─────────────────────────────────────────────────────────
// Claude actualiza este bloque cada domingo.
const MENU = {
  '2026-10-26': {
    desayuno: 'Café con leche de avena · tostada integral con aguacate y tomate',
    almuerzo: 'Pechuga de pollo a la plancha · patata cocida · brócoli al vapor',
    merienda: 'Manzana · nueces (20g)',
    cena:     'Tortilla de claras con champiñones · ensalada verde',
  },
  '2026-10-27': {
    desayuno: 'Café con leche de avena · copos de avena con fruta',
    almuerzo: 'Merluza al horno · verduras asadas · arroz integral',
    merienda: 'Naranja · tostada integral con queso fresco',
    cena:     'Ensalada de atún con tomate, pepino y huevo duro',
  },
  '2026-10-28': {
    desayuno: 'Café con leche de avena · yogur natural con fresas y semillas',
    almuerzo: 'Lomo de cerdo a la plancha · judías verdes · patata al horno',
    merienda: 'Pera · tostada integral',
    cena:     'Crema de calabaza · pechuga de pollo a la plancha',
  },
  '2026-10-29': {
    desayuno: 'Café con leche de avena · tostada con tomate y aceite de oliva',
    almuerzo: 'Ensalada de pollo con lechuga, tomate, zanahoria y maíz',
    merienda: 'Plátano · almendras (15g)',
    cena:     'Revuelto de gambas con espárragos · tostada integral',
  },
  '2026-10-30': {
    desayuno: 'Café con leche de avena · tortita de avena con plátano',
    almuerzo: 'Filete de ternera · pisto de verduras · patata cocida',
    merienda: 'Fruta del tiempo',
    cena:     'Salmón a la plancha · ensalada de rúcula y tomate cherry',
  },
}

async function main() {
  const { createClient } = require('@supabase/supabase-js')
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

  console.log('📅 Cargando menú de la semana...\n')
  for (const [date, meals] of Object.entries(MENU)) {
    const { error } = await supabase
      .from('dv_meals')
      .upsert({ date, user_id: USER_ID, ...meals }, { onConflict: 'date,user_id' })
    if (error) console.error(`❌ ${date}:`, error.message)
    else       console.log(`✓  ${date}  ${meals.almuerzo.split('·')[0].trim()}`)
  }
  console.log('\n✅ ¡Menú listo en la app!')
}

main().catch(console.error)
