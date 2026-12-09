import { useDark, th, cardStyle } from '../../../lib/theme'
import { G } from '../../../lib/constants'
import { fmtShort } from '../../../lib/utils'
import { ViewHeader, GLabel, EmptyState, IBtn, Chip } from '../../shared'

function QuedadaCard({ q, past, onEdit, onDel, onCycle }) {
  const dark=useDark(); const colors=th(dark)
  const ST={
    pendiente:  { bg:'#fef3c7', color:'#92400e', label:'⏳ Pendiente' },
    confirmada: { bg:dark?colors.inp:G[50], color:dark?colors.sub:G[600], label:'✅ Confirmada' },
    cancelada:  { bg:'#fee2e2', color:'#991b1b', label:'❌ Cancelada' },
  }
  const s=ST[q.status||'pendiente']
  return (
    <div style={{...cardStyle(dark),marginBottom:10,opacity:past?0.6:1,borderLeft:`4px solid ${colors.mut}`,borderRadius:'0 12px 12px 0'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div style={{flex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4,flexWrap:'wrap'}}>
            <span style={{fontSize:15,fontWeight:600,color:colors.txt}}>{q.title}</span>
            <button onClick={onCycle} style={{fontSize:12,padding:'3px 10px',borderRadius:20,border:'none',cursor:'pointer',background:s.bg,color:s.color,fontWeight:500,minHeight:28}}>
              {s.label}
            </button>
          </div>
          <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
            <Chip icon="📅">{fmtShort(q.date)}</Chip>
            {q.time&&<Chip icon="🕐">{q.time}</Chip>}
            {q.place&&<Chip icon="📍">{q.place}</Chip>}
          </div>
          {q.people&&<div style={{fontSize:13,color:colors.mut,marginTop:6}}>👤 {q.people}</div>}
          {q.notes&&<div style={{fontSize:12,color:colors.mut,marginTop:4,fontStyle:'italic'}}>{q.notes}</div>}
        </div>
        <div style={{display:'flex',gap:4}}>
          <IBtn onClick={onEdit}>✏️</IBtn>
          <IBtn onClick={onDel} red>🗑️</IBtn>
        </div>
      </div>
    </div>
  )
}

export default function QuedadasTab({ data, T, setModal, deleteQuedada, cycleStatus }) {
  const all=[...data.quedadas].sort((a,b)=>(a.date||'').localeCompare(b.date||''))
  const up=all.filter(q=>!q.date||q.date>=T)
  const past=all.filter(q=>q.date&&q.date<T)
  return (
    <div style={{maxWidth:700}}>
      <ViewHeader title="Quedadas" sub="Planes con tu gente" onAdd={()=>setModal({type:'quedada'})}/>
      {all.length===0&&<EmptyState icon="👥" text="¡Organiza tu primera quedada!" onAdd={()=>setModal({type:'quedada'})} addLabel="+ Nueva quedada"/>}
      {up.length>0 && <><GLabel>Próximas ({up.length})</GLabel>{up.map(q=><QuedadaCard key={q.id} q={q} onEdit={()=>setModal({type:'quedada',edit:q})} onDel={()=>deleteQuedada(q.id)} onCycle={()=>cycleStatus(q.id,q.status)}/>)}</>}
      {past.length>0 && <><GLabel>Pasadas</GLabel>{past.map(q=><QuedadaCard key={q.id} q={q} past onEdit={()=>setModal({type:'quedada',edit:q})} onDel={()=>deleteQuedada(q.id)} onCycle={()=>cycleStatus(q.id,q.status)}/>)}</>}
    </div>
  )
}
