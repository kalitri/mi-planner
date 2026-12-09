import { G, BLOCKS } from '../../lib/constants'
import { th } from '../../lib/theme'
import { todayISO, fmtFull } from '../../lib/utils'
import { SearchIcon, BarChartIcon, SunIcon, MoonIcon, LogoutIcon, UserIcon } from './icons'

export default function MobileTabBar({ activeBlock, activeTab, navigate, dark, toggleDark, user, onShowStats, onShowSearch, onLogout }) {
  const colors = th(dark)
  const block = BLOCKS.find(b => b.id === activeBlock)

  return (
    <div style={{ background: colors.card, borderBottom: `1px solid ${colors.border}` }}>
      {/* Top row: block name + actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 1rem 0.5rem' }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: colors.txt }}>🌿 {block?.label}</div>
          <div style={{ fontSize: 11, color: colors.mut }}>{fmtFull(todayISO())}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button onClick={onShowSearch} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 8, color: colors.sub, display: 'flex', alignItems: 'center', minWidth: 44, minHeight: 44, justifyContent: 'center' }}>
            <SearchIcon size={20} color={colors.sub} />
          </button>
          <button onClick={onShowStats} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 8, color: colors.sub, display: 'flex', alignItems: 'center', minWidth: 44, minHeight: 44, justifyContent: 'center' }}>
            <BarChartIcon size={20} color={colors.sub} />
          </button>
          <button onClick={toggleDark} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 8, color: colors.mut, display: 'flex', alignItems: 'center', minWidth: 44, minHeight: 44, justifyContent: 'center' }}>
            {dark ? <SunIcon size={18} color={colors.mut} /> : <MoonIcon size={18} color={colors.mut} />}
          </button>
          <button onClick={onLogout} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 8, color: colors.mut, display: 'flex', alignItems: 'center', minWidth: 44, minHeight: 44, justifyContent: 'center' }}>
            <LogoutIcon size={18} color={colors.mut} />
          </button>
        </div>
      </div>

      {/* Scrollable tab pills */}
      {block && (
        <div style={{ overflowX: 'auto', display: 'flex', gap: 8, padding: '0 1rem 0.6rem', scrollbarWidth: 'none' }}>
          {block.tabs.map(tab => {
            const isActive = tab.id === activeTab
            return (
              <button
                key={tab.id}
                onClick={() => navigate(activeBlock, tab.id)}
                style={{
                  flexShrink: 0,
                  padding: '7px 16px',
                  borderRadius: 20,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 400,
                  background: isActive ? G[600] : colors.border,
                  color: isActive ? 'white' : colors.sub,
                  fontFamily: 'inherit',
                  minHeight: 34,
                  whiteSpace: 'nowrap',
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
}
