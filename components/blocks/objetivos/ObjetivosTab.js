import { useState } from 'react'
import { useDark, th, btnPrimary, btnSec, cardStyle } from '../../../lib/theme'
import { G, GOAL_CATEGORIES, MESES } from '../../../lib/constants'
import { EmptyState, GLabel, IBtn, FF, ConfirmModal } from '../../shared'
import { todayISO, fmtShort } from '../../../lib/utils'

const BB_STATS_URL = 'https://bloodbowlanalytics.com/?section=profiles&sub=coach&id=28204&name=kalitri'

function calcMargen(wins, draws, losses, target) {
  const total = wins + draws + losses
  if (total === 0) return null
  const winrate = wins / total * 100
  const enObjetivo = winrate >= target
  if (enObjetivo) {
    if (target <= 0) return { type: 'safe', n: null } // siempre en objetivo
    const n = Math.floor(wins * 100 / target - total)
    return { type: 'safe', n: Math.max(0, n) }
  } else {
    if (target >= 100) return losses > 0 ? { type: 'impossible' } : { type: 'need', n: 1 }
    const n = Math.ceil((target * total - 100 * wins) / (100 - target))
    return { type: 'need', n: Math.max(1, n) }
  }
}

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 8 }, (_, i) => CURRENT_YEAR - 2 + i)

function GoalModal({ goal, onSave, onClose, isMobile }) {
  const dark = useDark(); const colors = th(dark)
  const [form, setForm] = useState(goal ? { ...goal, goal: goal.goal ?? '', current: goal.current ?? '', wins: goal.wins ?? '', draws: goal.draws ?? '', losses: goal.losses ?? '', due_date: goal.due_date ?? '' } : {
    title: '', type: 'normal', goal: '', unit: '', category: 'fisico',
    year: CURRENT_YEAR, due_date: '', current: '', wins: '', draws: '', losses: ''
  })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState(null)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.title.trim()) return setErr('El título es obligatorio')
    setSaving(true); setErr(null)
    try { await onSave(form); onClose() }
    catch (e) { setErr(e.message || 'Error al guardar') }
    finally { setSaving(false) }
  }

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: isMobile ? 'flex-end' : 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: colors.card, borderRadius: isMobile ? '16px 16px 0 0' : 16, padding: '1.5rem', width: isMobile ? '100%' : 460, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', border: `1px solid ${colors.border}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: colors.txt }}>{goal?.id ? 'Editar' : 'Nuevo'} objetivo</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 22, color: colors.mut, lineHeight: 1, minWidth: 36, minHeight: 36 }}>×</button>
        </div>

        <FF label="Título *">
          <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Ej: Correr 100 km" style={{ width: '100%' }} onKeyDown={e => e.key === 'Enter' && submit()} autoFocus />
        </FF>

        <FF label="Tipo">
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ v: 'normal', l: 'Normal' }, { v: 'winrate', l: 'Winrate' }].map(({ v, l }) => (
              <button key={v} onClick={() => set('type', v)} style={{ padding: '6px 20px', borderRadius: 20, border: `2px solid ${form.type === v ? G[400] : colors.border}`, background: form.type === v ? G[50] : 'transparent', color: form.type === v ? G[600] : colors.mut, cursor: 'pointer', fontSize: 13, fontWeight: 500, minHeight: 36 }}>
                {l}
              </button>
            ))}
          </div>
        </FF>

        <FF label="Categoría">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {Object.entries(GOAL_CATEGORIES).map(([k, v]) => (
              <button key={k} onClick={() => set('category', k)} style={{ padding: '5px 10px', borderRadius: 20, border: `2px solid ${form.category === k ? v.color : 'transparent'}`, background: v.bg, color: v.color, cursor: 'pointer', fontSize: 12, fontWeight: 500, minHeight: 34 }}>
                {v.emoji} {v.label}
              </button>
            ))}
          </div>
        </FF>

        {form.type === 'winrate' ? (<>
          <FF label="Winrate objetivo (%)">
            <input type="number" min="0" max="100" step="0.01" value={form.goal} onChange={e => set('goal', e.target.value)} placeholder="Ej: 50" style={{ width: '100%' }} />
          </FF>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <FF label="Victorias">
              <input type="number" min="0" value={form.wins} onChange={e => set('wins', e.target.value)} placeholder="0" style={{ width: '100%' }} />
            </FF>
            <FF label="Empates">
              <input type="number" min="0" value={form.draws} onChange={e => set('draws', e.target.value)} placeholder="0" style={{ width: '100%' }} />
            </FF>
            <FF label="Derrotas">
              <input type="number" min="0" value={form.losses} onChange={e => set('losses', e.target.value)} placeholder="0" style={{ width: '100%' }} />
            </FF>
          </div>
        </>) : (<>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FF label="Meta (número)">
              <input type="number" min="0" value={form.goal} onChange={e => set('goal', e.target.value)} placeholder="Ej: 100" style={{ width: '100%' }} />
            </FF>
            <FF label="Unidad">
              <input value={form.unit || ''} onChange={e => set('unit', e.target.value)} placeholder="Ej: km, €, libros" style={{ width: '100%' }} />
            </FF>
          </div>
          <FF label="Progreso actual">
            <input type="number" min="0" value={form.current} onChange={e => set('current', e.target.value)} placeholder="0" style={{ width: '100%' }} />
          </FF>
        </>)}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FF label="Año">
            <select value={form.year} onChange={e => set('year', parseInt(e.target.value))} style={{ width: '100%' }}>
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </FF>
          <FF label="Fecha límite (opcional)">
            <input type="date" value={form.due_date || ''} onChange={e => set('due_date', e.target.value)} style={{ width: '100%' }} />
          </FF>
        </div>

        {err && <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontSize: 13, color: '#991b1b' }}>⚠️ {err}</div>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: '1rem' }}>
          <button onClick={onClose} style={{ ...btnSec(dark), minHeight: 44 }} disabled={saving}>Cancelar</button>
          <button onClick={submit} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1, minHeight: 44 }} disabled={saving}>
            {saving ? '...' : goal?.id ? '💾 Guardar' : '+ Añadir'}
          </button>
        </div>
      </div>
    </div>
  )
}

function DoneConfirmDialog({ goal, hasAchievement, onSaveAsLogro, onJustMark, onCancel, isMobile, colors }) {
  const dark = useDark(); const c = th(dark)
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
      <div style={{ ...cardStyle(c.card ? undefined : {}), background: c.card, border: `1px solid ${c.border}`, borderRadius: 16, padding: '1.5rem', maxWidth: 360, width: '90%' }}>
        <div style={{ fontSize: 24, textAlign: 'center', marginBottom: 12 }}>🏆</div>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: c.txt, marginBottom: 8, textAlign: 'center' }}>¡Objetivo conseguido!</h3>
        <p style={{ fontSize: 14, color: c.mut, marginBottom: 20, textAlign: 'center' }}>
          {hasAchievement
            ? '¿Marcar como conseguido? (ya tiene un logro guardado)'
            : '¿Guardarlo también como logro en tu línea de tiempo?'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!hasAchievement && (
            <button onClick={onSaveAsLogro} style={{ ...btnPrimary, justifyContent: 'center', minHeight: 44 }}>
              ✓ Sí, guardar como logro
            </button>
          )}
          <button onClick={onJustMark} style={{ background: '#dcfce7', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 16px', cursor: 'pointer', fontSize: 14, fontWeight: 500, minHeight: 44 }}>
            {hasAchievement ? '✓ Marcar como conseguido' : 'Solo marcar como conseguido'}
          </button>
          <button onClick={onCancel} style={{ ...btnSec(dark), minHeight: 40, textAlign: 'center', justifyContent: 'center' }}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}

function GoalCard({ goal, achievements, onEdit, onDelete, onMarkDone, onSave }) {
  const dark = useDark(); const colors = th(dark)
  const cat = GOAL_CATEGORIES[goal.category] || GOAL_CATEGORIES.otro
  const isWinrate = goal.type === 'winrate'
  const isConseguido = goal.status === 'conseguido'

  const wins = parseInt(goal.wins) || 0
  const draws = parseInt(goal.draws) || 0
  const losses = parseInt(goal.losses) || 0
  const totalGames = wins + draws + losses
  const winrate = totalGames > 0 ? (wins / totalGames * 100) : 0
  const targetWinrate = parseFloat(goal.goal) || 50
  const isEnObjetivo = winrate >= targetWinrate

  const current = parseFloat(goal.current) || 0
  const goalVal = parseFloat(goal.goal) || 0
  const progress = goalVal > 0 ? Math.min(current / goalVal * 100, 100) : 0

  const [updatingRecord, setUpdatingRecord] = useState(false)
  const [recordForm, setRecordForm] = useState({ wins, draws, losses })
  const [recordSaving, setRecordSaving] = useState(false)

  const openRecord = () => {
    setRecordForm({ wins, draws, losses })
    setUpdatingRecord(true)
  }

  const saveRecord = async () => {
    setRecordSaving(true)
    try {
      await onSave({
        ...goal,
        wins: parseInt(recordForm.wins) || 0,
        draws: parseInt(recordForm.draws) || 0,
        losses: parseInt(recordForm.losses) || 0,
      })
      setUpdatingRecord(false)
    } finally {
      setRecordSaving(false)
    }
  }

  const margen = isWinrate ? calcMargen(wins, draws, losses, targetWinrate) : null

  return (
    <div style={{ ...cardStyle(dark), marginBottom: 10, borderLeft: `4px solid ${isConseguido ? '#16a34a' : cat.color}`, borderRadius: '0 12px 12px 0' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: colors.txt }}>{goal.title}</span>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: cat.bg, color: cat.color, fontWeight: 500 }}>
              {cat.emoji} {cat.label}
            </span>
            {goal.year && <span style={{ fontSize: 12, color: colors.mut }}>{goal.year}</span>}
            {isConseguido && (
              <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: '#dcfce7', color: '#16a34a', fontWeight: 600 }}>
                ✓ Conseguido
              </span>
            )}
          </div>

          {isWinrate ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: isEnObjetivo ? '#16a34a' : '#dc2626' }}>
                  {winrate.toFixed(2)}%
                </span>
                <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: isEnObjetivo ? '#dcfce7' : '#fee2e2', color: isEnObjetivo ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                  {isEnObjetivo ? 'En objetivo' : 'Por debajo'}
                </span>
                <span style={{ fontSize: 12, color: colors.mut }}>Meta: {targetWinrate}%</span>
              </div>
              <div style={{ display: 'flex', gap: 16, marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: '#16a34a', fontWeight: 600 }}>V {wins}</span>
                <span style={{ fontSize: 13, color: '#d97706', fontWeight: 600 }}>E {draws}</span>
                <span style={{ fontSize: 13, color: '#dc2626', fontWeight: 600 }}>D {losses}</span>
                <span style={{ fontSize: 12, color: colors.mut }}>{totalGames} partidas</span>
              </div>

              {/* Margen */}
              {margen && (
                <div style={{ fontSize: 12, color: margen.type === 'safe' ? '#16a34a' : margen.type === 'impossible' ? '#dc2626' : '#d97706', marginBottom: 8, fontStyle: 'italic' }}>
                  {margen.type === 'safe' && margen.n === null && '✓ No hay forma de bajar de esta meta'}
                  {margen.type === 'safe' && margen.n === 0 && `⚠️ Al límite — la próxima derrota te dejará por debajo del ${targetWinrate}%`}
                  {margen.type === 'safe' && margen.n >= 1 && `Puedes perder hasta ${margen.n} partida${margen.n !== 1 ? 's' : ''} seguida${margen.n !== 1 ? 's' : ''} sin bajar del ${targetWinrate}%`}
                  {margen.type === 'need' && `Necesitas ganar ${margen.n} partida${margen.n !== 1 ? 's' : ''} seguida${margen.n !== 1 ? 's' : ''} para llegar al ${targetWinrate}%`}
                  {margen.type === 'impossible' && 'Con derrotas existentes no es posible alcanzar el 100%'}
                </div>
              )}

              {/* Botones acción winrate */}
              {!updatingRecord && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a href={BB_STATS_URL} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, background: 'transparent', color: colors.sub, fontSize: 12, fontWeight: 500, cursor: 'pointer', textDecoration: 'none', minHeight: 30 }}>
                    📊 Ver mis stats
                  </a>
                  <button onClick={openRecord} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 8, border: `1px solid ${G[400]}`, background: 'transparent', color: G[600], fontSize: 12, fontWeight: 500, cursor: 'pointer', minHeight: 30 }}>
                    🎯 Actualizar récord
                  </button>
                </div>
              )}

              {/* Form actualizar récord */}
              {updatingRecord && (
                <div style={{ marginTop: 6, padding: '10px 12px', background: colors.bg, borderRadius: 10, border: `1px solid ${colors.border}` }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: colors.sub, marginBottom: 8 }}>Actualizar récord</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 10 }}>
                    {[['wins', 'V', '#16a34a'], ['draws', 'E', '#d97706'], ['losses', 'D', '#dc2626']].map(([k, l, c]) => (
                      <div key={k}>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: c, marginBottom: 3 }}>{l}</label>
                        <input
                          type="number" min="0"
                          value={recordForm[k]}
                          onChange={e => setRecordForm(f => ({ ...f, [k]: e.target.value }))}
                          style={{ width: '100%', textAlign: 'center' }}
                        />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={saveRecord} disabled={recordSaving} style={{ ...btnPrimary, fontSize: 12, padding: '5px 14px', minHeight: 32, opacity: recordSaving ? 0.7 : 1 }}>
                      {recordSaving ? '...' : '💾 Guardar'}
                    </button>
                    <button onClick={() => setUpdatingRecord(false)} style={{ ...btnSec(dark), fontSize: 12, padding: '5px 12px', minHeight: 32 }}>
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 13, color: colors.mut }}>
                  {current} / {goalVal} {goal.unit || ''}
                </span>
                <span style={{ fontSize: 12, color: colors.sub, fontWeight: 500 }}>
                  {Math.round(progress)}%
                </span>
              </div>
              {!isConseguido && (
                <div style={{ height: 6, background: colors.border, borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: G[400], borderRadius: 3 }} />
                </div>
              )}
            </div>
          )}

          {goal.due_date && !isConseguido && (
            <div style={{ fontSize: 12, color: colors.mut, marginTop: 5 }}>
              ⏰ Límite: {fmtShort(goal.due_date)}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
          <IBtn onClick={onEdit}>✏️</IBtn>
          <IBtn onClick={onDelete} red>🗑️</IBtn>
          {!isWinrate && !isConseguido && (
            <button onClick={onMarkDone} title="Marcar como conseguido" style={{ border: `1px solid ${G[400]}`, borderRadius: 8, padding: '4px 6px', cursor: 'pointer', background: 'transparent', color: G[400], fontSize: 13, fontWeight: 700, minHeight: 30, minWidth: 30 }}>
              ✓
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ObjetivosTab({ goals, achievements, onSave, onDelete, onMarkDone, onSaveAchievement, isMobile }) {
  const dark = useDark(); const colors = th(dark)
  const [showForm, setShowForm] = useState(false)
  const [editGoal, setEditGoal] = useState(null)
  const [pendingDone, setPendingDone] = useState(null)
  const [localConfirm, setLocalConfirm] = useState(null)
  const [filterYear, setFilterYear] = useState('')

  const filtered = filterYear
    ? goals.filter(g => g.year === parseInt(filterYear))
    : goals

  const active = filtered.filter(g => g.status !== 'conseguido')
  const done = filtered.filter(g => g.status === 'conseguido')

  const handleMarkDone = goal => {
    const hasAchievement = achievements.some(a => a.goal_id === goal.id)
    setPendingDone({ goal, hasAchievement })
  }

  const confirmMarkDone = async saveAsLogro => {
    if (!pendingDone) return
    const { goal } = pendingDone
    await onMarkDone(goal)
    if (saveAsLogro && !pendingDone.hasAchievement) {
      await onSaveAchievement({
        title: goal.title,
        date: todayISO(),
        category: goal.category || 'otro',
        note: null,
        goal_id: goal.id
      })
    }
    setPendingDone(null)
  }

  const handleDelete = goal => setLocalConfirm({
    message: `¿Eliminar el objetivo "${goal.title}"?`,
    onConfirm: async () => { await onDelete(goal.id); setLocalConfirm(null) }
  })

  const years = [...new Set(goals.map(g => g.year).filter(Boolean))].sort((a, b) => b - a)

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 600, color: colors.txt }}>Objetivos 🎯</h1>
          <p style={{ color: colors.mut, fontSize: 14, marginTop: 4 }}>
            {active.length} en progreso · {done.length} conseguidos
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {years.length > 1 && (
            <select value={filterYear} onChange={e => setFilterYear(e.target.value)} style={{ fontSize: 13, padding: '6px 10px', minHeight: 36 }}>
              <option value="">Todos los años</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          )}
          <button onClick={() => { setEditGoal(null); setShowForm(true) }} style={{ ...btnPrimary, minHeight: 44 }}>
            + Objetivo
          </button>
        </div>
      </div>

      {goals.length === 0 && (
        <EmptyState icon="🎯" text="Todavía no hay objetivos" onAdd={() => setShowForm(true)} addLabel="+ Objetivo" />
      )}

      {active.length > 0 && (
        <>
          <GLabel>En progreso ({active.length})</GLabel>
          {active.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              achievements={achievements}
              onSave={onSave}
              onEdit={() => { setEditGoal(goal); setShowForm(true) }}
              onDelete={() => handleDelete(goal)}
              onMarkDone={() => handleMarkDone(goal)}
            />
          ))}
        </>
      )}

      {done.length > 0 && (
        <>
          <GLabel>Conseguidos ({done.length})</GLabel>
          {done.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              achievements={achievements}
              onSave={onSave}
              onEdit={() => { setEditGoal(goal); setShowForm(true) }}
              onDelete={() => handleDelete(goal)}
              onMarkDone={() => {}}
            />
          ))}
        </>
      )}

      {showForm && (
        <GoalModal
          goal={editGoal}
          onSave={onSave}
          onClose={() => { setShowForm(false); setEditGoal(null) }}
          isMobile={isMobile}
        />
      )}

      {pendingDone && (
        <DoneConfirmDialog
          goal={pendingDone.goal}
          hasAchievement={pendingDone.hasAchievement}
          onSaveAsLogro={() => confirmMarkDone(true)}
          onJustMark={() => confirmMarkDone(false)}
          onCancel={() => setPendingDone(null)}
          isMobile={isMobile}
          colors={colors}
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
