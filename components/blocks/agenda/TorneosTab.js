import { useState } from 'react'
import { useDark, th, cardStyle, btnPrimary } from '../../../lib/theme'
import { G, CATEGORIAS } from '../../../lib/constants'
import { fmtShort } from '../../../lib/utils'
import { GLabel, EmptyState, IBtn, Chip } from '../../shared'

function EventoCard({ e, past, onEdit, onDel }) {
  const dark=useDark(); const colors=th(dark)
  const cat=CATEGORIAS[e.categoria||'general']||CATEGORIAS.general
  return (
    <div style={{...cardStyle(dark),marginBottom:10,opacity:past?0.6:1,borderLeft:`4px solid ${cat.color}`,borderRadius:'0 12px 12px 0'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div style={{flex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4,flexWrap:'wrap'}}>
            <span style={{fontSize:16}}>{cat.emoji}</span>
            <span style={{fontSize:15,fontWeight:600,color:colors.txt}}>{e.title}</span>
            <span style={{fontSize:11,padding:'2px 8px',borderRadius:20,background:cat.bg,color:cat.color,fontWeight:500}}>{cat.label}</span>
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

export default function TorneosTab({ data, T, setModal, deleteEvento }) {
  const dark=useDark(); const colors=th(dark)
  const [filtro, setFiltro] = useState('todos')

  const torneos = data.eventos.filter(e=>e.categoria==='bloodbowl'||e.categoria==='futbol')
  const filtrados = filtro==='todos' ? torneos : torneos.filter(e=>e.categoria===filtro)
  const up   = [...filtrados].filter(e=>e.date>=T).sort((a,b)=>a.date.localeCompare(b.date))
  const past = [...filtrados].filter(e=>e.date<T).sort((a,b)=>b.date.localeCompare(a.date))

  const bbCount  = torneos.filter(e=>e.categoria==='bloodbowl').length
  const futCount = torneos.filter(e=>e.categoria==='futbol').length

  const FILTROS = [
    { id:'todos',     label:'Todos',      count: torneos.length },
    { id:'bloodbowl', label:'Blood Bowl', count: bbCount },
    { id:'futbol',    label:'Fútbol',     count: futCount },
  ]

  return (
    <div style={{maxWidth:700}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Torneos y partidas</h1>
          <p style={{color:colors.mut,fontSize:14,marginTop:4}}>Blood Bowl y Fútbol</p>
        </div>
        <button onClick={()=>setModal({type:'evento',defaultCategoria:'bloodbowl'})} style={{...btnPrimary,minHeight:44}}>+ Añadir</button>
      </div>

      {/* Stats rápidas */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:'1.5rem'}}>
        <div style={{...cardStyle(dark),borderLeft:`4px solid ${CATEGORIAS.bloodbowl.color}`}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:4}}>BLOOD BOWL</div>
          <div style={{fontSize:26,fontWeight:700,color:CATEGORIAS.bloodbowl.color}}>{bbCount}</div>
          <div style={{fontSize:12,color:colors.mut}}>partidas registradas</div>
          <div style={{fontSize:12,color:CATEGORIAS.bloodbowl.color,marginTop:4,fontWeight:500}}>
            {data.eventos.filter(e=>e.categoria==='bloodbowl'&&e.date>=T).length} próximas
          </div>
        </div>
        <div style={{...cardStyle(dark),borderLeft:`4px solid ${CATEGORIAS.futbol.color}`}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:4}}>FÚTBOL</div>
          <div style={{fontSize:26,fontWeight:700,color:CATEGORIAS.futbol.color}}>{futCount}</div>
          <div style={{fontSize:12,color:colors.mut}}>partidos registrados</div>
          <div style={{fontSize:12,color:CATEGORIAS.futbol.color,marginTop:4,fontWeight:500}}>
            {data.eventos.filter(e=>e.categoria==='futbol'&&e.date>=T).length} próximos
          </div>
        </div>
      </div>

      {/* Filtro */}
      <div style={{display:'flex',gap:8,marginBottom:'1.25rem'}}>
        {FILTROS.map(f=>(
          <button key={f.id} onClick={()=>setFiltro(f.id)} style={{
            padding:'7px 16px',borderRadius:20,border:'none',cursor:'pointer',
            fontSize:13,fontWeight:filtro===f.id?600:400,
            background:filtro===f.id?G[600]:colors.border,
            color:filtro===f.id?'white':colors.sub,
            fontFamily:'inherit', minHeight:36,
          }}>
            {f.label} {f.count>0&&`(${f.count})`}
          </button>
        ))}
      </div>

      {filtrados.length===0 && <EmptyState icon="🏟️" text={`No hay ${filtro==='todos'?'torneos ni partidas':filtro==='bloodbowl'?'partidas de Blood Bowl':'partidos de Fútbol'} apuntados todavía`} onAdd={()=>setModal({type:'evento',defaultCategoria:filtro==='todos'?'bloodbowl':filtro})} addLabel="+ Añadir"/>}
      {up.length>0   && <><GLabel>Próximos ({up.length})</GLabel>{up.map(e=><EventoCard key={e.id} e={e} onEdit={()=>setModal({type:'evento',edit:e})} onDel={()=>deleteEvento(e.id)}/>)}</>}
      {past.length>0 && <><GLabel>Pasados</GLabel>{past.map(e=><EventoCard key={e.id} e={e} past onEdit={()=>setModal({type:'evento',edit:e})} onDel={()=>deleteEvento(e.id)}/>)}</>}
    </div>
  )
}
