import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useDark, th, cardStyle, btnSec, btnPrimary } from '../../../lib/theme'
import { G, WORKOUT_TIPOS } from '../../../lib/constants'
import { getWeekDates, fmtShort, fmtDuracion, ritmoStr } from '../../../lib/utils'
import { supabase } from '../../../lib/supabase'
import { EmptyState, IBtn, Chip } from '../../shared'

function WorkoutCard({ w, onEdit, onDel }) {
  const dark=useDark(); const colors=th(dark)
  const [imgUrl,setImgUrl] = useState(null)
  const [showImg,setShowImg] = useState(false)
  const tipo = WORKOUT_TIPOS[w.tipo]||WORKOUT_TIPOS.otro
  const loadImg = async () => {
    if (imgUrl) { setShowImg(v=>!v); return }
    const {data} = await supabase.storage.from('workout-routes').createSignedUrl(w.route_image_path,3600)
    if(data?.signedUrl){ setImgUrl(data.signedUrl); setShowImg(true) }
  }
  return (
    <div style={{...cardStyle(dark),marginBottom:10,borderLeft:`4px solid ${tipo.color}`}}>
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8}}>
        <div style={{flex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6,flexWrap:'wrap'}}>
            <span style={{fontSize:18}}>{tipo.emoji}</span>
            <span style={{fontSize:15,fontWeight:600,color:colors.txt}}>{tipo.label}</span>
            <span style={{fontSize:11,padding:'2px 8px',borderRadius:20,background:tipo.bg,color:tipo.color,fontWeight:500}}>{fmtShort(w.date)}{w.started_at?` · ${w.started_at.slice(0,5)}`:''}</span>
          </div>
          <div style={{display:'flex',gap:12,flexWrap:'wrap',paddingLeft:26}}>
            {w.distancia_km!=null && <Chip icon="📍">{parseFloat(w.distancia_km).toFixed(2)} km</Chip>}
            {w.duracion_min!=null && <Chip icon="⏱">{fmtDuracion(w.duracion_min)}</Chip>}
            {w.ritmo_medio !=null && <Chip icon="⚡">{ritmoStr(w.ritmo_medio)} min/km</Chip>}
            {w.kcal_activas!=null && <Chip icon="🔥">{w.kcal_activas} kcal</Chip>}
            {w.fc_media    !=null && <Chip icon="❤️">{w.fc_media} lpm</Chip>}
            {w.fc_max      !=null && <Chip icon="❤️‍🔥">máx {w.fc_max} lpm</Chip>}
            {w.pasos       !=null && <Chip icon="👟">{w.pasos.toLocaleString()} pasos</Chip>}
          </div>
          {w.zonas_fc && Object.values(w.zonas_fc).some(Boolean) && (
            <div style={{display:'flex',gap:6,marginTop:6,paddingLeft:26,flexWrap:'wrap'}}>
              {['z1','z2','z3','z4','z5'].map((z,i)=>w.zonas_fc[z]>0&&(
                <span key={z} style={{fontSize:11,padding:'1px 6px',borderRadius:4,background:['#bbf7d0','#fef08a','#fed7aa','#fecaca','#f5d0fe'][i],color:'#374151'}}>{`Z${i+1}: ${w.zonas_fc[z]}m`}</span>
              ))}
            </div>
          )}
          {w.notes && <div style={{fontSize:12,color:colors.mut,marginTop:4,paddingLeft:26,fontStyle:'italic'}}>{w.notes}</div>}
          {w.route_image_path && (
            <div style={{marginTop:6,paddingLeft:26}}>
              <button onClick={loadImg} style={{...btnSec(dark),padding:'3px 10px',fontSize:12,minHeight:32}}>🗺 {showImg?'Ocultar':'Ver mapa'}</button>
              {showImg&&imgUrl&&<img src={imgUrl} alt="ruta" style={{display:'block',marginTop:6,maxWidth:'100%',borderRadius:8,maxHeight:300,objectFit:'cover'}}/>}
            </div>
          )}
        </div>
        <div style={{display:'flex',gap:2,flexShrink:0}}>
          <IBtn onClick={onEdit}>✏️</IBtn>
          <IBtn onClick={onDel} red>🗑️</IBtn>
        </div>
      </div>
    </div>
  )
}

export default function WorkoutTab({ data, T, setModal, deleteWorkout, toast }) {
  const dark=useDark(); const colors=th(dark)
  const [periodo, setPeriodo] = useState('semana')
  const weekDates = getWeekDates(0)
  const mesActual = T.slice(0,7)
  const wos = data.workouts || []
  const filtrados = periodo==='semana' ? wos.filter(w=>weekDates.includes(w.date))
    : periodo==='mes' ? wos.filter(w=>w.date.startsWith(mesActual)) : wos
  const totalKm   = filtrados.reduce((a,w)=>a+(parseFloat(w.distancia_km)||0),0)
  const totalMin  = filtrados.reduce((a,w)=>a+(parseInt(w.duracion_min)||0),0)
  const totalKcal = filtrados.reduce((a,w)=>a+(parseInt(w.kcal_activas)||0),0)
  const carreras  = wos.filter(w=>w.tipo==='correr'&&w.ritmo_medio!=null)

  return (
    <div style={{maxWidth:700}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Entrenamientos</h1>
          <p style={{color:colors.mut,fontSize:14,marginTop:4}}>Histórico de actividad física</p>
        </div>
        <button onClick={()=>setModal({type:'workout',defaultDate:T})} style={{...btnPrimary,minHeight:44}}>+ Añadir</button>
      </div>
      <div style={{display:'flex',gap:6,marginBottom:'1.25rem'}}>
        {[['semana','Esta semana'],['mes','Este mes'],['todo','Todo']].map(([p,l])=>(
          <button key={p} onClick={()=>setPeriodo(p)} style={{padding:'6px 16px',borderRadius:20,border:'none',cursor:'pointer',fontSize:13,fontWeight:periodo===p?600:400,background:periodo===p?G[600]:colors.border,color:periodo===p?'white':colors.mut,minHeight:36}}>
            {l}
          </button>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:'1.5rem'}}>
        {[{l:'Sesiones',v:filtrados.length},{l:'Distancia',v:`${totalKm.toFixed(1)} km`},{l:'Tiempo',v:fmtDuracion(totalMin)},{l:'Calorías',v:totalKcal?`${totalKcal} kcal`:'-'}].map(s=>(
          <div key={s.l} style={{...cardStyle(dark),textAlign:'center',padding:'0.75rem'}}>
            <div style={{fontSize:20,fontWeight:700,color:colors.txt}}>{s.v}</div>
            <div style={{fontSize:11,color:colors.mut,marginTop:3}}>{s.l}</div>
          </div>
        ))}
      </div>
      {carreras.length>=2 && (
        <div style={{...cardStyle(dark),marginBottom:'1.5rem'}}>
          <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>📈 Evolución del ritmo en carrera</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={carreras.slice(-30)} margin={{top:5,right:10,left:0,bottom:5}}>
              <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d4030':'#e5f0d8'}/>
              <XAxis dataKey="date" tick={{fontSize:10,fill:colors.mut}} tickFormatter={d=>{const dt=new Date(d+'T12:00:00');return`${dt.getDate()}/${dt.getMonth()+1}`}}/>
              <YAxis tick={{fontSize:10,fill:colors.mut}} domain={['auto','auto']} tickFormatter={ritmoStr} reversed/>
              <Tooltip contentStyle={{background:colors.card,border:`1px solid ${colors.border}`,borderRadius:8,fontSize:12}} labelFormatter={d=>fmtShort(d)} formatter={v=>[`${ritmoStr(v)} min/km`,'Ritmo']}/>
              <Line type="monotone" dataKey="ritmo_medio" stroke="#dc2626" strokeWidth={2} dot={{r:3,fill:'#dc2626',strokeWidth:0}} connectNulls/>
            </LineChart>
          </ResponsiveContainer>
          <p style={{fontSize:11,color:colors.mut,margin:'4px 0 0',textAlign:'right'}}>Eje Y invertido: arriba = más rápido</p>
        </div>
      )}
      {wos.length===0 && <EmptyState icon="🏃" text="Sin entrenamientos — añade el primero" onAdd={()=>setModal({type:'workout',defaultDate:T})} addLabel="+ Añadir entrenamiento"/>}
      {filtrados.length===0&&wos.length>0 && <EmptyState icon="🏃" text="Sin entrenamientos en este período"/>}
      {[...filtrados].reverse().map(w=>(
        <WorkoutCard key={w.id} w={w} onEdit={()=>setModal({type:'workout',edit:{...w,ritmo_medio_str:ritmoStr(w.ritmo_medio),_zonas:w.zonas_fc||{z1:'',z2:'',z3:'',z4:'',z5:''},_imageFile:null}})} onDel={()=>deleteWorkout(w.id)}/>
      ))}
    </div>
  )
}
