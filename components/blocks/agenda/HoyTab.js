import { useState } from 'react'
import { useDark, th, cardStyle, btnSec, btnPrimary } from '../../../lib/theme'
import { G, CATEGORIAS, COMIDAS } from '../../../lib/constants'
import { fmtFull, fmtShort, getWeekDates } from '../../../lib/utils'
import { SectionCard, Muted, IBtn } from '../../shared'

export default function HoyTab({ data, T, addTask, toggleTask, deleteTask, moveTask, setModal, isMobile, deleteEvento, deleteQuedada }) {
  const dark=useDark(); const colors=th(dark)
  const [newTask, setNewTask] = useState('')
  const [verHistorial, setVerH] = useState(false)
  const [movingTask, setMoving] = useState(null)

  const dow=new Date().getDay()
  const dayName=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][dow===0?6:dow-1]
  const todayTasks  = data.tareas.filter(t=>t.date===T)
  const doneTasks   = data.tareas.filter(t=>t.done)
  const todayEvents = data.eventos.filter(e=>e.date===T).sort((a,b)=>(a.time||'').localeCompare(b.time||''))
  const todayQ      = data.quedadas.filter(q=>q.date===T).sort((a,b)=>(a.time||'').localeCompare(b.time||''))
  const todayMenu   = data.menu[T]||{}
  const weekDates   = getWeekDates(0)
  const weekEvents  = data.eventos.filter(e=>weekDates.includes(e.date)).length
  const weekQs      = data.quedadas.filter(q=>weekDates.includes(q.date)).length
  const weekMenuDays= weekDates.filter(d=>Object.values(data.menu[d]||{}).some(Boolean)).length

  const handleAdd=()=>{ if(!newTask.trim())return; addTask(newTask.trim()); setNewTask('') }

  return (
    <div style={{maxWidth:700}}>
      <div style={{marginBottom:'1.5rem'}}>
        <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>{dayName}, {fmtFull(T)}</h1>
        <p style={{color:colors.mut,fontSize:14,marginTop:4}}>{todayTasks.filter(t=>!t.done).length} tareas · {todayEvents.length+todayQ.length} eventos</p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:12,marginBottom:'1.5rem'}}>
        {[
          { l:'Pendientes hoy',      v:todayTasks.filter(t=>!t.done).length },
          { l:'Eventos esta semana', v:weekEvents+weekQs },
          { l:'Quedadas próximas',   v:data.quedadas.filter(q=>q.date&&q.date>=T).length },
          { l:'Días menú planif.',   v:weekMenuDays },
        ].map(s=>(
          <div key={s.l} style={{...cardStyle(dark),textAlign:'center'}}>
            <div style={{fontSize:30,fontWeight:700,color:G[600]}}>{s.v}</div>
            <div style={{fontSize:12,color:colors.mut,marginTop:4}}>{s.l}</div>
          </div>
        ))}
      </div>

      <SectionCard title="✅ Tareas de hoy">
        <div style={{display:'flex',gap:8,marginBottom:12}}>
          <input value={newTask} onChange={e=>setNewTask(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAdd()} placeholder="Nueva tarea… (Enter para añadir)" style={{flex:1}}/>
          <button onClick={handleAdd} style={{...btnPrimary,minHeight:44}}>+ Añadir</button>
        </div>
        {todayTasks.length===0&&<Muted>No hay tareas para hoy</Muted>}
        {todayTasks.map(t=>(
          <div key={t.id} style={{display:'flex',alignItems:'center',gap:10,padding:'6px 0',borderBottom:`1px solid ${colors.border}`}}>
            <button onClick={()=>toggleTask(t.id,t.done)} style={{width:22,height:22,borderRadius:'50%',flexShrink:0,border:`2px solid ${t.done?G[400]:colors.mut}`,background:t.done?G[400]:'transparent',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',minWidth:22}}>
              {t.done&&<span style={{color:'white',fontSize:12,fontWeight:700}}>✓</span>}
            </button>
            <span style={{flex:1,fontSize:14,color:t.done?colors.mut:colors.txt,textDecoration:t.done?'line-through':'none'}}>{t.text}</span>
            {movingTask===t.id ? (
              <input type="date" defaultValue={t.date||T} onChange={e=>{moveTask(t.id,e.target.value);setMoving(null)}} onBlur={()=>setMoving(null)} autoFocus style={{fontSize:12,padding:'2px 6px',borderRadius:4,border:`1px solid ${G[400]}`,background:colors.inp,color:colors.txt}}/>
            ) : (
              <button onClick={()=>setMoving(t.id)} title="Mover a otro día" style={{border:'none',background:'none',cursor:'pointer',fontSize:14,padding:4,opacity:0.5,lineHeight:1,minWidth:28,minHeight:28}}>📅</button>
            )}
            <button onClick={()=>deleteTask(t.id)} style={{border:'none',background:'none',cursor:'pointer',color:colors.mut,fontSize:18,lineHeight:1,minWidth:28,minHeight:28}}>×</button>
          </div>
        ))}
        {doneTasks.length>0 && (
          <div style={{marginTop:12}}>
            <button onClick={()=>setVerH(v=>!v)} style={{...btnSec(dark),padding:'5px 12px',fontSize:12,minHeight:36}}>
              {verHistorial?'▲ Ocultar historial':`▼ Ver completadas (${doneTasks.length})`}
            </button>
            {verHistorial && (
              <div style={{marginTop:8}}>
                {[...doneTasks].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(t=>(
                  <div key={t.id} style={{display:'flex',alignItems:'center',gap:10,padding:'5px 0',borderBottom:`1px solid ${colors.border}`,opacity:0.6}}>
                    <span style={{fontSize:12,color:colors.mut,minWidth:60}}>{fmtShort(t.date)}</span>
                    <span style={{flex:1,fontSize:13,color:colors.mut,textDecoration:'line-through'}}>{t.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </SectionCard>

      <SectionCard title="🥗 Menú de hoy">
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
          {COMIDAS.map(c=>(
            <div key={c} style={{background:dark?colors.inp:G[50],borderRadius:8,padding:'10px 12px',border:`1px solid ${colors.border}`}}>
              <div style={{fontSize:11,color:colors.mut,fontWeight:600,letterSpacing:'0.05em',marginBottom:4}}>{c.toUpperCase()}</div>
              <div style={{fontSize:14,color:todayMenu[c]?colors.txt:colors.mut,fontStyle:todayMenu[c]?'normal':'italic'}}>{todayMenu[c]||'Sin planificar'}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="📅 Eventos del día" action={
        <div style={{display:'flex',gap:6}}>
          <button onClick={()=>setModal({type:'evento',defaultDate:T})} style={{...btnPrimary,padding:'5px 10px',fontSize:12,minHeight:36}}>+ Evento</button>
          <button onClick={()=>setModal({type:'quedada',defaultDate:T})} style={{...btnSec(dark),padding:'5px 10px',fontSize:12,minHeight:36}}>+ Quedada</button>
        </div>
      }>
        {todayEvents.length===0&&todayQ.length===0&&<Muted>Día libre 🎉</Muted>}
        {[...todayEvents.map(e=>({...e,_tipo:'evento'})),...todayQ.map(q=>({...q,_tipo:'quedada'}))].map(i=>{
          const cat=CATEGORIAS[i.categoria||'general']||CATEGORIAS.general
          return (
            <div key={i.id} style={{display:'flex',alignItems:'center',gap:10,padding:'7px 0',borderBottom:`1px solid ${colors.border}`}}>
              <span style={{fontSize:16}}>{i._tipo==='quedada'?'👥':cat.emoji}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:14,fontWeight:500,color:colors.txt,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{i.title}</div>
                {i.place&&<div style={{fontSize:12,color:colors.mut}}>📍 {i.place}</div>}
              </div>
              {i.time&&<div style={{fontSize:13,color:colors.sub,flexShrink:0}}>{i.time}</div>}
              {!i.recurrente&&(
                <>
                  <IBtn onClick={()=>setModal({type:i._tipo==='quedada'?'quedada':'evento',edit:i})}>✏️</IBtn>
                  <IBtn onClick={()=>i._tipo==='quedada'?deleteQuedada(i.id):deleteEvento(i.id)} red>🗑️</IBtn>
                </>
              )}
            </div>
          )
        })}
      </SectionCard>
    </div>
  )
}
