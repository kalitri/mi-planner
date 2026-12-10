import { useState } from 'react'
import { useDark, th, cardStyle, btnSec, btnPrimary } from '../../../lib/theme'
import { G, CATEGORIAS, DIAS_C, MESES, WORKOUT_TIPOS, CAL_DOT_COLORS } from '../../../lib/constants'
import { toISO, fmtFull } from '../../../lib/utils'
import { IBtn, Muted } from '../../shared'

function dotColor(item) {
  const cat = item.categoria || 'general'
  if (cat === 'bloodbowl') return CAL_DOT_COLORS.bloodbowl
  if (cat === 'futbol') return CAL_DOT_COLORS.futbol
  if (item._tipo === 'quedada') return CAL_DOT_COLORS.quedada
  return CAL_DOT_COLORS.evento
}

export default function CalendarioTab({ data, T, setModal, isMobile, toggleEvento, deleteEvento, deleteQuedada, deleteBBTournament }) {
  const dark=useDark(); const colors=th(dark)
  const hoy = new Date()
  const [mes, setMes]      = useState(hoy.getMonth())
  const [anio, setAnio]    = useState(hoy.getFullYear())
  const [diaSelec, setDia] = useState(T)

  const primerDia = new Date(anio,mes,1)
  const inicioGrid = new Date(primerDia)
  const dow = primerDia.getDay()
  inicioGrid.setDate(primerDia.getDate()-(dow===0?6:dow-1))
  const celdas=[]
  const cur=new Date(inicioGrid)
  while(celdas.length<42){ celdas.push(new Date(cur)); cur.setDate(cur.getDate()+1) }

  const prevMes=()=>{ if(mes===0){setMes(11);setAnio(a=>a-1)}else setMes(m=>m-1) }
  const nextMes=()=>{ if(mes===11){setMes(0);setAnio(a=>a+1)}else setMes(m=>m+1) }

  const eventosDelDia = d => {
    const iso=toISO(d)
    const evts=data.eventos.filter(e=>e.date===iso)
    const qs=data.quedadas.filter(q=>q.date===iso)
    const wos=(data.workouts||[]).filter(w=>w.date===iso)
    const bbt=(data.bbTournaments||[]).filter(t=>t.date===iso)
    return [
      ...evts.map(e=>({...e,_tipo:'evento'})),
      ...qs.map(q=>({...q,_tipo:'quedada',categoria:'quedada'})),
      ...wos.map(w=>({...w,_tipo:'workout',categoria:'workout',title:(WORKOUT_TIPOS[w.tipo]||WORKOUT_TIPOS.otro).emoji+' '+(WORKOUT_TIPOS[w.tipo]||WORKOUT_TIPOS.otro).label})),
      ...bbt.map(t=>({...t,_tipo:'bbtorneo',categoria:'bloodbowl',title:t.name})),
    ]
  }

  const eventosSelec = eventosDelDia(new Date(diaSelec+'T12:00:00'))

  return (
    <div style={{maxWidth:1100}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem'}}>
        <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Calendario</h1>
        <button onClick={()=>setModal({type:'evento'})} style={{...btnPrimary,minHeight:44}}>+ Nuevo evento</button>
      </div>

      <div style={{display:'flex',gap:16,alignItems:'flex-start',flexDirection:isMobile?'column':'row'}}>
        <div style={{flex:'1 1 0',minWidth:0,width:isMobile?'100%':undefined}}>
          <div style={cardStyle(dark)}>
            {/* Leyenda */}
            <div style={{display:'flex',gap:16,flexWrap:'wrap',marginBottom:14,paddingBottom:12,borderBottom:`1px solid ${colors.border}`}}>
              {[
                { label:'Evento',     color: CAL_DOT_COLORS.evento },
                { label:'Quedada',    color: CAL_DOT_COLORS.quedada },
                { label:'Blood Bowl', color: CAL_DOT_COLORS.bloodbowl },
                { label:'Fútbol',     color: CAL_DOT_COLORS.futbol },
              ].map(l=>(
                <span key={l.label} style={{display:'inline-flex',alignItems:'center',gap:6,fontSize:12}}>
                  <span style={{width:10,height:10,borderRadius:'50%',background:l.color,display:'inline-block',flexShrink:0}}/>
                  <span style={{color:colors.sub}}>{l.label}</span>
                </span>
              ))}
            </div>
            {/* Nav mes */}
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
              <button onClick={prevMes} style={{...btnSec(dark),padding:'6px 14px',minHeight:44}}>◀</button>
              <span style={{fontSize:20,fontWeight:600,color:colors.txt}}>{MESES[mes]} {anio}</span>
              <button onClick={nextMes} style={{...btnSec(dark),padding:'6px 14px',minHeight:44}}>▶</button>
            </div>
            {/* Cabecera */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:2,marginBottom:4}}>
              {DIAS_C.map(d=>(
                <div key={d} style={{textAlign:'center',fontSize:12,fontWeight:600,color:colors.sub,padding:'4px 0'}}>{d}</div>
              ))}
            </div>
            {/* Días */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:2}}>
              {celdas.map((d,i)=>{
                const iso=toISO(d); const esMes=d.getMonth()===mes
                const esHoy=iso===T; const esSel=iso===diaSelec
                const evts=eventosDelDia(d)
                return (
                  <div key={i} onClick={()=>setDia(iso)} style={{
                    minHeight:isMobile?44:68,padding:isMobile?'4px 2px':'6px 4px',borderRadius:8,cursor:'pointer',
                    background:esSel?G[600]:esHoy?G[50]:'transparent',
                    border:esHoy&&!esSel?`2px solid ${G[400]}`:'2px solid transparent',
                    opacity:esMes?1:0.3,
                  }}>
                    <div style={{fontSize:isMobile?12:14,fontWeight:esHoy?700:400,color:esSel?'white':esHoy?G[600]:colors.txt,marginBottom:3,textAlign:'center'}}>
                      {d.getDate()}
                    </div>
                    <div style={{display:'flex',flexWrap:'wrap',gap:2,justifyContent:'center'}}>
                      {evts.slice(0,3).map((e,j)=>(
                        <div key={j} style={{width:7,height:7,borderRadius:'50%',background:esSel?'white':dotColor(e)}}/>
                      ))}
                      {evts.length>3 && <div style={{fontSize:9,color:esSel?'white':colors.mut}}>+{evts.length-3}</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Panel derecho */}
        <div style={{flex:'0 0 272px',width:isMobile?'100%':272}}>
          <div style={cardStyle(dark)}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
              <div style={{fontSize:14,fontWeight:600,color:colors.txt}}>{fmtFull(diaSelec)}</div>
              <button onClick={()=>setModal({type:'evento',defaultDate:diaSelec})} style={{...btnPrimary,padding:'5px 10px',fontSize:12,minHeight:36}}>+ Añadir</button>
            </div>
            {eventosSelec.length===0 && <Muted>Sin eventos este día</Muted>}
            {eventosSelec.map(e=>{
              const cat=CATEGORIAS[e.categoria||'general']||CATEGORIAS.general
              const done=!!e.completed
              return (
                <div key={e.id} style={{display:'flex',alignItems:'center',gap:8,padding:'7px 8px',borderRadius:8,marginBottom:5,background:cat.bg,border:`1px solid ${cat.color}25`,opacity:done?0.5:1}}>
                  {e._tipo==='evento'&&!e.recurrente ? (
                    <button onClick={ev=>{ev.stopPropagation();toggleEvento(e.id,done)}} style={{width:18,height:18,borderRadius:4,flexShrink:0,border:`2px solid ${done?G[400]:G[200]}`,background:done?G[400]:'white',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',padding:0}}>
                      {done&&<span style={{color:'white',fontSize:10,fontWeight:800}}>✓</span>}
                    </button>
                  ) : <span style={{width:18,flexShrink:0}}/>}
                  <span style={{fontSize:16,flexShrink:0}}>{cat.emoji}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:500,color:G[800],overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',textDecoration:done?'line-through':'none'}}>{e.title}</div>
                    <div style={{fontSize:11,color:G[400]}}>{e.time&&`🕐 ${e.time}`}{e.place&&` · 📍 ${e.place}`}</div>
                  </div>
                  {!e.recurrente && (
                    <div style={{display:'flex',gap:2,flexShrink:0}}>
                      <IBtn onClick={()=>setModal({type:e._tipo==='quedada'?'quedada':e._tipo==='bbtorneo'?'bbtorneo':'evento',edit:e})}>✏️</IBtn>
                      <IBtn onClick={()=>e._tipo==='quedada'?deleteQuedada(e.id):e._tipo==='bbtorneo'?deleteBBTournament(e.id):deleteEvento(e.id)} red>🗑️</IBtn>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
