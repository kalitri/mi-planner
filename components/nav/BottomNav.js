import { G, BLOCKS } from '../../lib/constants'
import { CalendarIcon, WalletIcon, StarIcon, TrophyIcon } from './icons'

const BLOCK_ICON = { agenda: CalendarIcon, finanzas: WalletIcon, upgrade: StarIcon, objetivos: TrophyIcon }

export default function BottomNav({ activeBlock, navigate }) {
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: G[600],
      display: 'flex',
      borderTop: `2px solid ${G[800]}`,
      zIndex: 200,
      height: 64,
    }}>
      {BLOCKS.map(block => {
        const isActive = block.id === activeBlock
        const Icon = BLOCK_ICON[block.id]
        return (
          <button
            key={block.id}
            onClick={() => navigate(block.id, block.defaultTab)}
            style={{
              flex: 1, border: 'none', cursor: 'pointer',
              background: 'transparent',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 3, fontFamily: 'inherit', padding: '8px 4px',
              position: 'relative',
            }}
          >
            {/* pill behind icon when active */}
            {isActive && (
              <span style={{
                position: 'absolute',
                top: 10,
                width: 44, height: 28, borderRadius: 14,
                background: G[800],
              }} />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>
              <Icon size={20} color={isActive ? G[50] : G[200]} />
            </span>
            <span style={{
              fontSize: 11, fontWeight: isActive ? 600 : 400,
              color: isActive ? G[50] : G[200],
            }}>
              {block.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
