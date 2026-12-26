import { useState } from 'react'
import { useDark, th, btnPrimary, btnSec, cardStyle } from '../../../lib/theme'
import { G, GOAL_CATEGORIES, MESES } from '../../../lib/constants'
import { EmptyState, IBtn, FF, ConfirmModal } from '../../shared'
import { todayISO, fmtShort } from '../../../lib/utils'

function localToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function LogroModal({ achievement, goals, onSave, onClose, isMobile }) {
  const dark = useDark(); const colors = th(dark)
  const [form, setForm] = useState(achievement ? { ...achievement } : {
    title: '', date: localToday(), category: 'otro', note: '', goal_id: ''
  })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState(null)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.title.trim()) return setErr('El título es obligatorio')
    if (!form.date) return setErr('La fecha es obligatoria')
    setSaving(true); setErr(null)
    try { await onSave(form); onClose() }
    catch (e) { setErr(e.message || 'Error al guardar') }
    finally { setSaving(false) }
  }

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: isMobile ? 'flex-end' : 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: colors.card, borderRadius: isMobile ? '16px 16px 0 0' : 16, padding: '1.5rem', width: isMobile ? '100%' : 460, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', border: `1px solid ${colors.border}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: colors.txt }}>{achievement?.id ? 'Editar' : 'Nuevo'} logro</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 22, color: colors.mut, lineHeight: 1, minWidth: 36, minHeight: 36 }}>×</button>
        </div>

        <FF label="Título *">
          <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Ej: Acabé mi primer 10K" style={{ width: '100%' }} onKeyDown={e => e.key === 'Enter' && submit()} autoFocus />
        </FF>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FF label="Fecha *">
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} style={{ width: '100%' }} />
          </FF>
          <FF label="Categoría">
            <select value={form.category || 'otro'} onChange={e => set('category', e.target.value)} style={{ width: '100%' }}>
              {Object.entries(GOAL_CATEGORIES).map(([k, v]) => (
                <option key={k} value={k}>{v.emoji} {v.label}</option>
              ))}
            </select>
          </FF>
        </div>

        <FF label="Nota (opcional)">
          <textarea value={form.note || ''} onChange={e => set('note', e.target.value)} placeholder="Describe este logro..." style={{ width: '100%', minHeight: 60 }} />
        </FF>

        {goals.length > 0 && (
          <FF label="Objetivo relacionado (opcional)">
            <select value={form.goal_id || ''} onChange={e => set('goal_id', e.target.value || null)} style={{ width: '100%' }}>
              <option value="">Sin objetivo relacionado</option>
              {goals.map(g => (
                <option key={g.id} value={g.id}>{g.title} ({g.year})</option>
              ))}
            </select>
          </FF>
        )}

        {err && <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontSize: 13, color: '#991b1b' }}>⚠️ {err}</div>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: '1rem' }}>
          <button onClick={onClose} style={{ ...btnSec(dark), minHeight: 44 }} disabled={saving}>Cancelar</button>
          <button onClick={submit} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1, minHeight: 44 }} disabled={saving}>
            {saving ? '...' : achievement?.id ? '💾 Guardar' : '+ Añadir'}
          </button>
        </div>
      </div>
    </div>
  )
}

function LogroCard({ achievement, goalName, onEdit, onDelete }) {
  const dark = useDark(); const colors = th(dark)
  const cat = GOAL_CATEGORIES[achievement.category] || GOAL_CATEGORIES.otro
  return (
    <div style={{ ...cardStyle(dark), borderLeft: `4px solid ${cat.color}`, borderRadius: '0 12px 12px 0', marginBottom: 8 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: colors.txt }}>{achievement.title}</span>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: cat.bg, color: cat.color, fontWeight: 500 }}>
              {cat.emoji} {cat.label}
            </span>
          </div>
          <div style={{ fontSize: 12, color: colors.mut, marginBottom: achievement.note || goalName ? 4 : 0 }}>
            📅 {fmtShort(achievement.date)}
          </div>
          {achievement.note && (
            <div style={{ fontSize: 13, color: colors.txt, fontStyle: 'italic', marginTop: 2 }}>{achievement.note}</div>
          )}
          {goalName && (
            <div style={{ fontSize: 12, color: colors.sub, marginTop: 4 }}>🎯 {goalName}</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <IBtn onClick={onEdit}>✏️</IBtn>
          <IBtn onClick={onDelete} red>🗑️</IBtn>
        </div>
      </div>
    </div>
  )
}

export default function LogrosTab({ achievements, goals, onSave, onDelete, isMobile }) {
  const dark = useDark(); const colors = th(dark)
  const currentYear = new Date().getFullYear()
  const [filterYear, setFilterYear] = useState(currentYear)
  const [filterCat, setFilterCat] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [localConfirm, setLocalConfirm] = useState(null)

  const years = [...new Set(achievements.map(a => {
    const d = new Date(a.date + 'T12:00:00')
    return d.getFullYear()
  }))].sort((a, b) => b - a)

  if (currentYear && !years.includes(currentYear) && years.length > 0) {
    years.unshift(currentYear)
  }
  const availableYears = years.length > 0 ? [...new Set([currentYear, ...years])].sort((a, b) => b - a) : [currentYear]

  const filtered = achievements
    .filter(a => {
      const year = new Date(a.date + 'T12:00:00').getFullYear()
      return (!filterYear || year === filterYear) && (!filterCat || a.category === filterCat)
    })
    .sort((a, b) => b.date.localeCompare(a.date))

  const countThisYear = achievements.filter(a => {
    const year = new Date(a.date + 'T12:00:00').getFullYear()
    return year === currentYear
  }).length

  const groups = {}
  filtered.forEach(a => {
    const d = new Date(a.date + 'T12:00:00')
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`
    if (!groups[key]) groups[key] = { label: `${MESES[d.getMonth()]} ${d.getFullYear()}`, items: [] }
    groups[key].items.push(a)
  })
  const sortedGroups = Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))

  const goalMap = {}
  goals.forEach(g => { goalMap[g.id] = g.title })

  const handleDelete = a => setLocalConfirm({
    message: `¿Eliminar el logro "${a.title}"?`,
    onConfirm: async () => { await onDelete(a.id); setLocalConfirm(null) }
  })

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 600, color: colors.txt }}>Logros 🏆</h1>
          <p style={{ color: colors.mut, fontSize: 14, marginTop: 4 }}>
            {countThisYear} logro{countThisYear !== 1 ? 's' : ''} en {currentYear}
          </p>
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true) }} style={{ ...btnPrimary, minHeight: 44 }}>
          + Logro
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <select value={filterYear || ''} onChange={e => setFilterYear(e.target.value ? parseInt(e.target.value) : '')} style={{ fontSize: 13, padding: '6px 10px', minHeight: 36 }}>
          <option value="">Todos los años</option>
          {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ fontSize: 13, padding: '6px 10px', minHeight: 36 }}>
          <option value="">Todas las categorías</option>
          {Object.entries(GOAL_CATEGORIES).map(([k, v]) => (
            <option key={k} value={k}>{v.emoji} {v.label}</option>
          ))}
        </select>
      </div>

      {achievements.length === 0 && (
        <EmptyState icon="🏆" text="Todavía no hay logros" onAdd={() => setShowForm(true)} addLabel="+ Logro" />
      )}

      {achievements.length > 0 && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: colors.mut }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          <p>No hay logros con estos filtros</p>
        </div>
      )}

      {/* Timeline */}
      {sortedGroups.map(([key, group]) => (
        <div key={key} style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: colors.sub, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, paddingBottom: 6, borderBottom: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
            📅 {group.label}
            <span style={{ fontSize: 11, fontWeight: 500, color: colors.mut }}>({group.items.length})</span>
          </div>
          {group.items.map(a => (
            <LogroCard
              key={a.id}
              achievement={a}
              goalName={a.goal_id ? goalMap[a.goal_id] : null}
              onEdit={() => { setEditItem(a); setShowForm(true) }}
              onDelete={() => handleDelete(a)}
            />
          ))}
        </div>
      ))}

      {showForm && (
        <LogroModal
          achievement={editItem}
          goals={goals}
          onSave={onSave}
          onClose={() => { setShowForm(false); setEditItem(null) }}
          isMobile={isMobile}
        />
      )}

      {localConfirm && (
        <ConfirmModal
          message={localConfirm.message}
          onConfirm={localConfirm.onConfirm}
          onCancel={() => setLocalConfirm(null)}
        />
      )}
    </div>
  )
}
