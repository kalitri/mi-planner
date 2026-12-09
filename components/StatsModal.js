import { useDark, th, cardStyle } from '../lib/theme'
import { G, CATEGORIAS, GASTO_CATS, COMIDAS } from '../lib/constants'
import { getWeekDates } from '../lib/utils'

export default function StatsModal({ data, T, onClose }) {
  const dark=useDark(); const colors=th(dark)
  const weekDates=getWeekDates(0)
  const mesActual=T.slice(0,7)

  const weekTasks=data.tareas.filter(t=>weekDates.includes(t.date))
  const donePct=weekTasks.length?Math.round(weekTasks.filter(t=>t.done).length/weekTasks.length*100):0

  const catCounts={}
  data.eventos.filter(e=>!e.recurrente).forEach(e=>{ const c=e.categoria||'general'; catCounts[c]=(catCounts[c]||0)+1 })
  const maxCat=Math.max(1,...Object.values(catCounts))

  const stCounts={ pendiente:0,confirmada:0,cancelada:0 }
  data.quedadas.forEach(q=>{ stCounts[q.status||'pendiente']++ })

  const menuFilled=weekDates.reduce((acc,d)=>acc+Object.values(data.menu[d]||{}).filter(Boolean).length,0)
  const menuTotal=weekDates.length*COMIDAS.length
  const menuPct=Math.round(menuFilled/menuTotal*100)

  const wos=data.workouts||[]
  const workoutSemana=wos.filter(w=>weekDates.includes(w.date)).length
  const workoutMes=wos.filter(w=>w.date?.startsWith(mesActual)).length
  const workoutKmSemana=wos.filter(w=>weekDates.includes(w.date)).reduce((a,w)=>a+(parseFloat(w.distancia_km)||0),0)

  const gastosEsteMes=(data.gastos||[]).filter(g=>g.date?.startsWith(mesActual))
  const totalEsteMes=gastosEsteMes.reduce((acc,g)=>acc+(parseFloat(g.amount)||0),0)
  const gastoPorCat={}
  gastosEsteMes.forEach(g=>{ const c=g.category||'otros'; gastoPorCat[c]=(gastoPorCat[c]||0)+(parseFloat(g.amount)||0) })
  const maxGastoCat=Math.max(1,...Object.values(gastoPorCat))

  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1500,padding:'1rem',overflowY:'auto'}}>
      <div style={{background:colors.bg,borderRadius:16,padding:'1.5rem',width:'100%',maxWidth:720,maxHeight:'90vh',overflowY:'auto',border:`1px solid ${colors.border}`}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1.5rem'}}>
          <h2 style={{fontSize:22,fontWeight:600,color:colors.txt}}>📊 Estadísticas</h2>
          <button onClick={onClose} style={{border:'none',background:'none',cursor:'pointer',fontSize:22,color:colors.mut,lineHeight:1,minWidth:36,minHeight:36}}>×</button>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <div style={cardStyle(dark)}>
            <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>✅ Tareas esta semana</div>
            <div style={{fontSize:32,fontWeight:700,color:colors.txt}}>{weekTasks.filter(t=>t.done).length}<span style={{fontSize:14,color:colors.mut}}>/{weekTasks.length}</span></div>
            <div style={{marginTop:8,height:8,borderRadius:4,background:colors.border,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${donePct}%`,background:G[400],borderRadius:4}}/>
            </div>
            <div style={{fontSize:12,color:colors.mut,marginTop:4}}>{donePct}% completadas</div>
          </div>

          <div style={cardStyle(dark)}>
            <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>🥗 Menú semanal</div>
            <div style={{fontSize:32,fontWeight:700,color:colors.txt}}>{menuFilled}<span style={{fontSize:14,color:colors.mut}}>/{menuTotal}</span></div>
            <div style={{marginTop:8,height:8,borderRadius:4,background:colors.border,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${menuPct}%`,background:G[400],borderRadius:4}}/>
            </div>
            <div style={{fontSize:12,color:colors.mut,marginTop:4}}>{menuPct}% planificado</div>
          </div>

          <div style={cardStyle(dark)}>
            <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>🏃 Entrenamientos</div>
            <div style={{display:'flex',gap:20,marginBottom:8,flexWrap:'wrap'}}>
              <div><div style={{fontSize:28,fontWeight:700,color:'#dc2626'}}>{workoutSemana}</div><div style={{fontSize:11,color:colors.mut}}>semana</div></div>
              <div><div style={{fontSize:28,fontWeight:700,color:colors.txt}}>{workoutMes}</div><div style={{fontSize:11,color:colors.mut}}>mes</div></div>
              <div><div style={{fontSize:28,fontWeight:700,color:colors.sub}}>{workoutKmSemana.toFixed(1)}</div><div style={{fontSize:11,color:colors.mut}}>km sem.</div></div>
            </div>
            <div style={{fontSize:12,color:colors.mut,borderTop:`1px solid ${colors.border}`,paddingTop:8}}>Total: {wos.length} registrados</div>
          </div>

          <div style={cardStyle(dark)}>
            <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>💰 Gastos este mes</div>
            <div style={{fontSize:32,fontWeight:700,color:'#dc2626',marginBottom:4}}>{totalEsteMes.toFixed(2)}€</div>
            <div style={{fontSize:12,color:colors.mut,marginBottom:12}}>{gastosEsteMes.length} gastos</div>
            {Object.entries(GASTO_CATS).filter(([k])=>gastoPorCat[k]>0).slice(0,4).map(([k,v])=>(
              <div key={k} style={{marginBottom:6}}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:colors.txt,marginBottom:2}}>
                  <span>{v.emoji} {v.label}</span>
                  <span style={{color:v.color,fontWeight:600}}>{(gastoPorCat[k]||0).toFixed(2)}€</span>
                </div>
                <div style={{height:5,borderRadius:3,background:colors.border,overflow:'hidden'}}>
                  <div style={{height:'100%',width:`${((gastoPorCat[k]||0)/maxGastoCat)*100}%`,background:v.color,borderRadius:3}}/>
                </div>
              </div>
            ))}
          </div>

          <div style={cardStyle(dark)}>
            <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>📅 Eventos por categoría</div>
            {Object.entries(CATEGORIAS).map(([k,v])=>(
              <div key={k} style={{marginBottom:8}}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:13,color:colors.txt,marginBottom:3}}>
                  <span>{v.emoji} {v.label}</span>
                  <span style={{color:colors.mut}}>{catCounts[k]||0}</span>
                </div>
                <div style={{height:6,borderRadius:3,background:colors.border,overflow:'hidden'}}>
                  <div style={{height:'100%',width:`${((catCounts[k]||0)/maxCat)*100}%`,background:v.color,borderRadius:3}}/>
                </div>
              </div>
            ))}
          </div>

          <div style={cardStyle(dark)}>
            <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>👥 Quedadas por estado</div>
            {[
              {k:'confirmada',label:'✅ Confirmadas',color:'#059669'},
              {k:'pendiente', label:'⏳ Pendientes', color:'#d97706'},
              {k:'cancelada', label:'❌ Canceladas',  color:'#dc2626'},
            ].map(s=>(
              <div key={s.k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
                <span style={{fontSize:13,color:colors.txt}}>{s.label}</span>
                <span style={{fontSize:24,fontWeight:700,color:s.color}}>{stCounts[s.k]}</span>
              </div>
            ))}
            <div style={{borderTop:`1px solid ${colors.border}`,paddingTop:8,fontSize:12,color:colors.mut}}>Total: {data.quedadas.length} quedadas</div>
          </div>
        </div>
      </div>
    </div>
  )
}
