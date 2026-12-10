import { useDark, th, cardStyle, btnPrimary } from '../../../lib/theme'
import { CATEGORIAS, EVENTOS_RECURRENTES } from '../../../lib/constants'
import { fmtShort } from '../../../lib/utils'
import { GLabel, EmptyState, IBtn, Chip } from '../../shared'

const DOW_LABELS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']

function LeagueCard({ liga, nextMatch, dark, colors }) {
  const futColor = CATEGORIAS.futbol.color
  return (
    <div style={{...cardStyle(dark),borderLeft:`4px solid ${futColor}`,marginBottom:12}}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
        <span style={{fontSize:18}}>⚽</span>
        <span style={{fontSize:16,fontWeight:600,color:colors.txt}}>{liga.title}</span>
        <span style={{fontSize:11,padding:'2px 8px',borderRadius:20,background:CATEGORIAS.futbol.bg,color:futColor,fontWeight:500}}>Liga</span>
      </div>
      <div style={{display:'flex',gap:24,flexWrap:'wrap'}}>
        <div>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:2}}>POSICIÓN</div>
          <div style={{fontSize:22,fontWeight:700,color:futColor}}>—</div>
        </div>
        <div>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:2}}>PRÓXIMO PARTIDO</div>
          {nextMatch
            ? <div style={{fontSize:13,color:colors.txt,fontWeight:500}}>{fmtShort(nextMatch.date)} · {nextMatch.time||liga.time}</div>
            : <div style={{fontSize:13,color:colors.mut}}>{DOW_LABELS[liga.dow]} · {liga.time}</div>
          }
        </div>
      </div>
    </div>
  )
}

function PartidoCard({ e, past, onEdit, onDel }) {
  const dark=useDark(); const colors=th(dark)
  const futColor = CATEGORIAS.futbol.color
  return (
    <div style={{...cardStyle(dark),marginBottom:8,opacity:past?0.6:1,borderLeft:`4px solid ${futColor}`,borderRadius:'0 12px 12px 0'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div style={{flex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4,flexWrap:'wrap'}}>
            <span style={{fontSize:16}}>⚽</span>
            <span style={{fontSize:15,fontWeight:600,color:colors.txt}}>{e.title}</span>
            {e.recurrente&&<span style={{fontSize:11,padding:'2px 8px',borderRadius:20,background:'#f0f9ff',color:'#0369a1',fontWeight:500}}>🔁 Semanal</span>}
          </div>
          <div style={{display:'flex',gap:14,flexWrap:'wrap',paddingLeft:24}}>
            <Chip icon="📅">{fmtShort(e.date)}</Chip>
            {e.time&&<Chip icon="🕐">{e.time}</Chip>}
            {e.place&&<Chip icon="📍">{e.place}</Chip>}
          </div>
          {e.notes&&<div style={{fontSize:12,color:colors.mut,marginTop:6,paddingLeft:24,fontStyle:'italic'}}>{e.notes}</div>}
        </div>
        {!e.recurrente&&<div style={{display:'flex',gap:4}}><IBtn onClick={onEdit}>✏️</IBtn><IBtn onClick={onDel} red>🗑️</IBtn></div>}
      </div>
    </div>
  )
}

export default function FutbolTab({ data, T, setModal, deleteEvento }) {
  const dark=useDark(); const colors=th(dark)

  const ligas = EVENTOS_RECURRENTES.filter(e=>e.categoria==='futbol').map(liga=>{
    const nextMatch = data.eventos
      .filter(e=>e.id?.startsWith(liga.prefix)&&e.date>=T)
      .sort((a,b)=>a.date.localeCompare(b.date))[0]
    return { ...liga, nextMatch }
  })

  const partidos = data.eventos.filter(e=>e.categoria==='futbol'&&!e.recurrente)
  const up   = [...partidos].filter(e=>e.date>=T).sort((a,b)=>a.date.localeCompare(b.date))
  const past = [...partidos].filter(e=>e.date<T).sort((a,b)=>b.date.localeCompare(a.date))

  const futCount = data.eventos.filter(e=>e.categoria==='futbol').length
  const futUp    = data.eventos.filter(e=>e.categoria==='futbol'&&e.date>=T).length

  return (
    <div style={{maxWidth:700}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Fútbol ⚽</h1>
          <p style={{color:colors.mut,fontSize:14,marginTop:4}}>Mis ligas y partidos</p>
        </div>
        <button onClick={()=>setModal({type:'evento',defaultCategoria:'futbol'})} style={{...btnPrimary,minHeight:44}}>+ Añadir partido</button>
      </div>

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:'1.5rem'}}>
        <div style={{...cardStyle(dark),borderLeft:`4px solid ${CATEGORIAS.futbol.color}`}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:4}}>TOTAL</div>
          <div style={{fontSize:26,fontWeight:700,color:CATEGORIAS.futbol.color}}>{futCount}</div>
          <div style={{fontSize:12,color:colors.mut}}>partidos registrados</div>
        </div>
        <div style={{...cardStyle(dark),borderLeft:`4px solid ${CATEGORIAS.futbol.color}`}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:4}}>PRÓXIMOS</div>
          <div style={{fontSize:26,fontWeight:700,color:CATEGORIAS.futbol.color}}>{futUp}</div>
          <div style={{fontSize:12,color:colors.mut}}>partidos próximos</div>
        </div>
      </div>

      {/* Ligas */}
      {ligas.length>0&&(
        <div style={{marginBottom:'1.5rem'}}>
          <GLabel>Mis ligas</GLabel>
          {ligas.map(liga=>(
            <LeagueCard key={liga.prefix} liga={liga} nextMatch={liga.nextMatch} dark={dark} colors={colors}/>
          ))}
        </div>
      )}

      {/* Partidos manuales */}
      {partidos.length===0&&<EmptyState icon="⚽" text="No hay partidos manuales todavía" onAdd={()=>setModal({type:'evento',defaultCategoria:'futbol'})} addLabel="+ Añadir partido"/>}
      {up.length>0&&<><GLabel>Próximos ({up.length})</GLabel>{up.map(e=><PartidoCard key={e.id} e={e} onEdit={()=>setModal({type:'evento',edit:e})} onDel={()=>deleteEvento(e.id)}/>)}</>}
      {past.length>0&&<><GLabel>Pasados</GLabel>{past.map(e=><PartidoCard key={e.id} e={e} past onEdit={()=>setModal({type:'evento',edit:e})} onDel={()=>deleteEvento(e.id)}/>)}</>}
    </div>
  )
}
