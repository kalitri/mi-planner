import { useDark, th, cardStyle, btnSec, btnPrimary } from '../../lib/theme'
import { G } from '../../lib/constants'

export function SectionCard({ title, children, action }) {
  const dark=useDark(); const colors=th(dark)
  return (
    <div style={{marginBottom:'1.25rem'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
        <div style={{fontSize:13,fontWeight:600,color:colors.sub,textTransform:'uppercase',letterSpacing:'0.06em'}}>{title}</div>
        {action}
      </div>
      <div style={cardStyle(dark)}>{children}</div>
    </div>
  )
}

export function ViewHeader({ title, sub, onAdd }) {
  const dark=useDark(); const colors=th(dark)
  return (
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.5rem'}}>
      <div>
        <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>{title}</h1>
        {sub&&<p style={{color:colors.mut,fontSize:14,marginTop:4}}>{sub}</p>}
      </div>
      {onAdd&&<button onClick={onAdd} style={btnPrimary}>+ Añadir</button>}
    </div>
  )
}

export function GLabel({ children }) {
  const dark=useDark(); const colors=th(dark)
  return <div style={{fontSize:12,fontWeight:600,color:colors.mut,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:10,marginTop:6,paddingBottom:6,borderBottom:`1px solid ${colors.border}`}}>{children}</div>
}

export function Chip({ icon, children }) {
  const dark=useDark(); const colors=th(dark)
  return <span style={{display:'inline-flex',alignItems:'center',gap:4,fontSize:12,color:colors.sub}}>{icon} {children}</span>
}

export function Muted({ children }) {
  const dark=useDark(); const colors=th(dark)
  return <p style={{margin:0,fontSize:14,color:colors.mut,fontStyle:'italic'}}>{children}</p>
}

export function EmptyState({ icon, text, onAdd, addLabel }) {
  const dark=useDark(); const colors=th(dark)
  return (
    <div style={{textAlign:'center',padding:'3rem',color:colors.mut}}>
      <div style={{fontSize:48,marginBottom:12}}>{icon}</div>
      <p style={{margin:0,fontSize:15,marginBottom:onAdd?16:0}}>{text}</p>
      {onAdd&&(
        <button onClick={onAdd} style={{...btnPrimary,margin:'16px auto 0',display:'inline-flex'}}>
          {addLabel||'+ Añadir'}
        </button>
      )}
    </div>
  )
}

export function FF({ label, children }) {
  const dark=useDark(); const colors=th(dark)
  return (
    <div style={{marginBottom:12}}>
      <label style={{display:'block',fontSize:13,color:colors.sub,marginBottom:5,fontWeight:500}}>{label}</label>
      {children}
    </div>
  )
}

export function IBtn({ children, onClick, red }) {
  return <button onClick={onClick} style={{border:'none',background:'none',cursor:'pointer',fontSize:16,padding:4,opacity:red?0.7:1,lineHeight:1,minWidth:28,minHeight:28,display:'inline-flex',alignItems:'center',justifyContent:'center'}}>{children}</button>
}

export function LoadingScreen() {
  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh',flexDirection:'column',gap:16,background:'#f0f7ea'}}>
      <div style={{fontSize:48}}>🌿</div>
      <div style={{fontSize:18,color:G[600],fontFamily:"'Inter',sans-serif"}}>Cargando tu planner...</div>
    </div>
  )
}

export function ErrorScreen({ mensaje, onRetry }) {
  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh',flexDirection:'column',gap:16,background:'#f0f7ea'}}>
      <div style={{fontSize:48}}>⚠️</div>
      <div style={{fontSize:16,color:'#991b1b',fontFamily:"'Inter',sans-serif"}}>{mensaje}</div>
      <button onClick={onRetry} style={{...btnPrimary,fontFamily:"'Inter',sans-serif"}}>Reintentar</button>
    </div>
  )
}

export function ToastContainer({ toasts }) {
  return (
    <div style={{position:'fixed',bottom:88,right:16,display:'flex',flexDirection:'column',gap:8,zIndex:3000,pointerEvents:'none'}}>
      {toasts.map(t=>(
        <div key={t.id} style={{background:G[800],color:'white',padding:'10px 16px',borderRadius:8,fontSize:13,fontWeight:500,boxShadow:'0 4px 12px rgba(0,0,0,0.3)',maxWidth:280,animation:'fadeIn 0.2s ease'}}>
          {t.msg}
        </div>
      ))}
    </div>
  )
}

export function ConfirmModal({ message, onConfirm, onCancel }) {
  const dark=useDark(); const colors=th(dark)
  return (
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000}}>
      <div style={{...cardStyle(dark),maxWidth:340,width:'90%',padding:'1.5rem'}}>
        <div style={{fontSize:16,fontWeight:600,color:colors.txt,marginBottom:'1rem'}}>{message}</div>
        <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
          <button onClick={onCancel} style={btnSec(dark)}>Cancelar</button>
          <button onClick={onConfirm} style={{background:'#dc2626',color:'white',border:'none',borderRadius:8,padding:'8px 20px',cursor:'pointer',fontSize:14,fontWeight:500,minHeight:44}}>Eliminar</button>
        </div>
      </div>
    </div>
  )
}

export function PlaceholderTab({ icon, text }) {
  const dark=useDark(); const colors=th(dark)
  return (
    <div style={{maxWidth:700}}>
      <div style={{textAlign:'center',padding:'4rem 2rem',color:colors.mut}}>
        <div style={{fontSize:56,marginBottom:16}}>{icon}</div>
        <p style={{margin:'0 0 8px',fontSize:16,color:colors.txt,fontWeight:500}}>Todavía no hay nada aquí</p>
        <p style={{margin:'0 0 24px',fontSize:14}}>{text}</p>
        <button disabled style={{...btnPrimary,opacity:0.5,cursor:'not-allowed'}}>+ Añadir (próximamente)</button>
      </div>
    </div>
  )
}
