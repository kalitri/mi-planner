import { useState } from 'react'
import { G, BLOCKS } from '../../lib/constants'
import { th } from '../../lib/theme'
import { todayISO, fmtFull } from '../../lib/utils'
import { CalendarIcon, WalletIcon, StarIcon, TrophyIcon, SearchIcon, BarChartIcon, SunIcon, MoonIcon, LogoutIcon } from './icons'

const BLOCK_ICON = { agenda: CalendarIcon, finanzas: WalletIcon, upgrade: StarIcon, objetivos: TrophyIcon }

export default function SidebarNav({ activeBlock, activeTab, navigate, dark, toggleDark, user, onShowStats, onLogout }) {
  const colors = th(dark)
  const [searchVal, setSearchVal] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearchKey = e => {
    if (e.key === 'Enter') setSearchQuery(searchVal)
    if (e.key === 'Escape') { setSearchVal(''); setSearchQuery('') }
  }

  return (
    <aside style={{
      width: 220,
      background: colors.sidebar,
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      overflowY: 'auto',
      zIndex: 100,
    }}>
      {/* Logo + date */}
      <div style={{ padding: '1.25rem 1.25rem 0.75rem', borderBottom: '1px solid rgba(0,0,0,0.25)' }}>
        <div style={{ color: '#EAF3DE', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{fontSize:20}}>🌿</span> Mi Planner
        </div>
        <div style={{ color: G[200], fontSize: 11, marginTop: 4 }}>{fmtFull(todayISO())}</div>
      </div>

      {/* Search */}
      <div style={{ padding: '0.6rem 1rem', borderBottom: '1px solid rgba(0,0,0,0.15)' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <span style={{ position: 'absolute', left: 9, color: G[200], display: 'flex', pointerEvents: 'none' }}>
            <SearchIcon size={14} color={G[200]} />
          </span>
          <input
            value={searchVal}
            onChange={e => setSearchVal(e.target.value)}
            onKeyDown={handleSearchKey}
            placeholder="Buscar…"
            style={{
              width: '100%', paddingLeft: 28, paddingRight: 8, paddingTop: 7, paddingBottom: 7,
              background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, color: G[100], fontSize: 13, minHeight: 34,
            }}
          />
        </div>
        {searchQuery && (
          <div style={{ marginTop: 6, fontSize: 11, color: G[200] }}>
            Buscando: <strong>{searchQuery}</strong>
            <button onClick={() => { setSearchVal(''); setSearchQuery('') }} style={{ marginLeft: 6, background: 'none', border: 'none', color: G[200], cursor: 'pointer', fontSize: 12 }}>✕</button>
          </div>
        )}
      </div>

      {/* Blocks */}
      <nav style={{ flex: 1, paddingTop: 6 }}>
        {BLOCKS.map(block => {
          const isActive = block.id === activeBlock
          const Icon = BLOCK_ICON[block.id]
          return (
            <div key={block.id}>
              <button
                onClick={() => navigate(block.id, block.defaultTab)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '0.6rem 1.25rem',
                  border: 'none', cursor: 'pointer', textAlign: 'left',
                  background: isActive ? G[800] : 'transparent',
                  color: isActive ? G[50] : G[100],
                  fontSize: 14, fontFamily: 'inherit', fontWeight: 600,
                  borderLeft: isActive ? `3px solid ${G[200]}` : '3px solid transparent',
                  minHeight: 44,
                }}
              >
                <Icon size={18} color={isActive ? G[100] : G[200]} />
                {block.label}
              </button>

              {isActive && (
                <div style={{ paddingBottom: 4 }}>
                  {block.tabs.map(tab => {
                    const isActiveTab = tab.id === activeTab
                    return (
                      <button
                        key={tab.id}
                        onClick={() => navigate(block.id, tab.id)}
                        style={{
                          display: 'block', width: '100%',
                          padding: '0.45rem 1.25rem 0.45rem 2.75rem',
                          border: 'none', cursor: 'pointer', textAlign: 'left',
                          background: isActiveTab ? 'rgba(255,255,255,0.1)' : 'transparent',
                          color: isActiveTab ? G[50] : G[200],
                          fontSize: 13, fontFamily: 'inherit',
                          borderLeft: isActiveTab ? `3px solid ${G[400]}` : '3px solid transparent',
                          minHeight: 36,
                        }}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid rgba(0,0,0,0.25)' }}>
        <div style={{ fontSize: 11, color: G[400], marginBottom: 8, wordBreak: 'break-all', textAlign: 'center' }}>{user?.email}</div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
          <button onClick={onShowStats} style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
            padding: '7px 8px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8,
            cursor: 'pointer', background: 'transparent', color: G[200], fontSize: 12, fontFamily: 'inherit', minHeight: 36,
          }}>
            <BarChartIcon size={13} color={G[200]} /> Stats
          </button>
          <button onClick={toggleDark} style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
            padding: '7px 8px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8,
            cursor: 'pointer', background: 'transparent', color: G[200], fontSize: 12, fontFamily: 'inherit', minHeight: 36,
          }}>
            {dark ? <SunIcon size={13} color={G[200]} /> : <MoonIcon size={13} color={G[200]} />}
            {dark ? 'Claro' : 'Oscuro'}
          </button>
        </div>
        <button onClick={onLogout} style={{
          width: '100%', padding: '7px', border: '1px solid rgba(0,0,0,0.25)', borderRadius: 8,
          cursor: 'pointer', background: 'transparent', color: G[200], fontSize: 12, fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 36,
        }}>
          <LogoutIcon size={13} color={G[200]} /> Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
