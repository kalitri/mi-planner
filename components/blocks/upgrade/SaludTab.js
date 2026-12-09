import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'
import { useDark, th, cardStyle, btnSec, btnPrimary } from '../../../lib/theme'
import { G } from '../../../lib/constants'
import { toISO, fmtShort, fmtFull, fileToBase64 } from '../../../lib/utils'
import { EmptyState, IBtn } from '../../shared'
import { getWeekDates } from '../../../lib/utils'
import { COMIDAS } from '../../../lib/constants'

const METRICAS = {
  weight:           { label:'Peso',         unit:'kg',   color:'#639922', decimals:1 },
  body_fat:         { label:'% Grasa',      unit:'%',    color:'#dc2626', decimals:1 },
  muscle_mass:      { label:'% Músculo',    unit:'%',    color:'#1d4ed8', decimals:1 },
  water:            { label:'% Agua',       unit:'%',    color:'#0891b2', decimals:1 },
  protein:          { label:'% Proteína',   unit:'%',    color:'#d97706', decimals:1 },
  bmi:              { label:'IMC',          unit:'',     color:'#7c3aed', decimals:1 },
  basal_metabolism: { label:'Metab. basal', unit:'kcal', color:'#0d9488', decimals:0 },
  body_age:         { label:'Edad corp.',   unit:'a',    color:'#9333ea', decimals:0 },
  body_score:       { label:'Puntuación',   unit:'pts',  color:'#059669', decimals:0 },
}
const RANGOS = { '7D':7, '1M':30, '3M':90, '1A':365 }

function ImportPanel({ metricas, workouts, setModal, toast, onClose }) {
  const dark=useDark(); const colors=th(dark)
  const [files, setFiles]     = useState([])
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError]     = useState(null)

  const analizar = async () => {
    if(!files.length) return
    setLoading(true); setError(null); setResults(null)
    try {
      const b64s = await Promise.all(Array.from(files).map(fileToBase64))
      const res  = await fetch('/api/analizar-captura',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({images:b64s})})
      const json = await res.json()
      if(json.error) throw new Error(json.error)
      setResults(json.resultados||[])
    } catch(e){ setError(e.message) }
    finally{ setLoading(false) }
  }

  const guardar = resultado => {
    const c = resultado.campos
    if(resultado.tipo==='bascula'){
      const existente = metricas.find(m=>m.date===c.date)
      const prefill   = existente ? {...existente,...c} : c
      setModal({type:'metrica', edit:prefill})
      if(existente) toast(`⚠️ Ya existe una medición del ${fmtShort(c.date)} — puedes sobreescribirla`)
    } else if(resultado.tipo==='entrenamiento'){
      setModal({type:'workout', edit:{...c, ritmo_medio_str:c.ritmo_medio||'', _zonas:{z1:'',z2:'',z3:'',z4:'',z5:''},_imageFile:null}})
    }
  }

  return (
    <div style={{...cardStyle(dark),marginBottom:'1.5rem'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <div style={{fontSize:14,fontWeight:600,color:colors.txt}}>📸 Importar capturas de Mi Fitness</div>
        <IBtn onClick={onClose}>✕</IBtn>
      </div>
      <p style={{fontSize:13,color:colors.mut,margin:'0 0 12px'}}>Sube capturas de la báscula o de un entrenamiento. Claude extrae los datos automáticamente.</p>
      <input type="file" accept="image/*" multiple onChange={e=>setFiles(e.target.files)} style={{marginBottom:10,fontSize:13,color:colors.txt}}/>
      {files.length>0 && (
        <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:10}}>
          {Array.from(files).map((f,i)=><span key={i} style={{fontSize:12,padding:'2px 8px',borderRadius:20,background:colors.border,color:colors.sub}}>{f.name}</span>)}
        </div>
      )}
      {error && <div style={{background:'#fee2e2',border:'1px solid #fca5a5',borderRadius:8,padding:'8px 12px',marginBottom:10,fontSize:13,color:'#991b1b'}}>⚠️ {error}</div>}
      <button onClick={analizar} disabled={!files.length||loading} style={{...btnPrimary,opacity:(!files.length||loading)?0.6:1,marginBottom:results?16:0,minHeight:44}}>
        {loading?'Analizando con Claude…':'🤖 Analizar capturas'}
      </button>
      {results && results.length===0 && <p style={{fontSize:13,color:colors.mut,marginTop:10}}>No se reconocieron datos en las imágenes.</p>}
      {(results||[]).map((r,i)=>(
        <div key={i} style={{...cardStyle(dark),marginTop:10,background:dark?colors.sidebar:G[50]}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
            <span style={{fontSize:13,fontWeight:600,color:colors.txt}}>
              {r.tipo==='bascula'?'⚖️ Báscula':r.tipo==='entrenamiento'?'🏃 Entrenamiento':'❓ Desconocido'}
              {r.campos?.date&&` · ${fmtShort(r.campos.date)}`}
              {r.campos?.time&&` · ${r.campos.time}`}
            </span>
            {r.tipo!=='desconocido' && <button onClick={()=>guardar(r)} style={{...btnPrimary,fontSize:12,padding:'4px 10px',minHeight:36}}>Revisar y guardar →</button>}
          </div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            {Object.entries(r.campos||{}).filter(([k])=>!['date','time','started_at'].includes(k)&&r.campos[k]!=null).map(([k,v])=>(
              <span key={k} style={{fontSize:12,padding:'2px 8px',borderRadius:20,background:colors.border,color:colors.txt}}>{k}: {v}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function SaludTab({ data, T, setModal, deleteMetrica, saveAnalysis, deleteAnalysis, user, toast }) {
  const dark=useDark(); const colors=th(dark)
  const [rango, setRango]           = useState('1M')
  const [metricaKey, setMetricaKey] = useState('weight')
  const [showImport, setShowImport] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisText, setAnalysisText]       = useState('')
  const [analysisError, setAnalysisError]     = useState(null)

  const todas   = data.metricas || []
  const cutoff  = new Date(T); cutoff.setDate(cutoff.getDate() - RANGOS[rango])
  const cutoffStr = toISO(cutoff)
  const filtradas = todas.filter(m => m.date >= cutoffStr)

  const conMedia = filtradas.map((point, i) => {
    const ventana = filtradas.slice(Math.max(0, i-6), i+1)
    const vals    = ventana.map(p => p[metricaKey]).filter(v => v != null)
    const avg     = vals.length > 0 ? Math.round(vals.reduce((a,b)=>a+b,0)/vals.length*10)/10 : null
    return { ...point, _avg: avg }
  })

  const ultima        = todas.length > 0 ? todas[todas.length-1] : null
  const anterior      = todas.length > 1 ? todas[todas.length-2] : null
  const tendencia     = ultima?.weight && anterior?.weight ? Math.round((parseFloat(ultima.weight) - parseFloat(anterior.weight))*100)/100 : null
  const meta          = data.bodyGoal?.target_weight ? parseFloat(data.bodyGoal.target_weight) : null
  const distMeta      = ultima?.weight && meta != null ? Math.round((parseFloat(ultima.weight) - meta)*10)/10 : null
  const hace30str     = toISO(new Date(new Date(T).getTime() - 30*24*60*60*1000))
  const hace30        = [...todas].filter(m => m.date <= hace30str).slice(-1)[0] || null
  const diff30        = ultima?.weight && hace30?.weight ? Math.round((parseFloat(ultima.weight) - parseFloat(hace30.weight))*100)/100 : null
  const metaGrasa     = data.bodyGoal?.target_body_fat ? parseFloat(data.bodyGoal.target_body_fat) : null
  const distMetaGrasa = ultima?.body_fat && metaGrasa != null ? Math.round((parseFloat(ultima.body_fat) - metaGrasa)*10)/10 : null
  const m             = METRICAS[metricaKey]

  return (
    <div style={{maxWidth:700}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Salud</h1>
          <p style={{color:colors.mut,fontSize:14,marginTop:4}}>Seguimiento corporal</p>
        </div>
        <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
          <button onClick={()=>setShowAnalysis(v=>!v)} style={{...btnSec(dark),fontSize:12,padding:'6px 10px',minHeight:36}}>📈 Analizar progreso</button>
          <button onClick={()=>setShowImport(v=>!v)} style={{...btnSec(dark),fontSize:12,padding:'6px 10px',minHeight:36}}>📸 Importar capturas</button>
          <button onClick={()=>setModal({type:'bodygoal',edit:data.bodyGoal||{}})} style={{...btnSec(dark),minHeight:36}}>🎯 Meta</button>
          <button onClick={()=>setModal({type:'metrica',defaultDate:T})} style={{...btnPrimary,minHeight:36}}>+ Medición</button>
        </div>
      </div>

      {showImport && <ImportPanel metricas={data.metricas} workouts={data.workouts} setModal={setModal} toast={toast} onClose={()=>setShowImport(false)}/>}

      {showAnalysis && (
        <div style={{...cardStyle(dark),marginBottom:'1.5rem'}}>
          <div style={{fontSize:14,fontWeight:600,color:colors.txt,marginBottom:12}}>📈 Análisis de progreso con IA</div>
          {analysisError && <div style={{background:'#fee2e2',border:'1px solid #fca5a5',borderRadius:8,padding:'8px 12px',marginBottom:10,fontSize:13,color:'#991b1b'}}>⚠️ {analysisError}</div>}
          <button onClick={async()=>{
            setAnalysisLoading(true); setAnalysisError(null)
            try {
              const weekDates=getWeekDates(0)
              const menuDone=data.menuDone||{}
              const menuPlanned=data.menu||{}
              const done=weekDates.flatMap(d=>COMIDAS.map(c=>menuDone[d]?.[c]?1:0)).reduce((a,b)=>a+b,0)
              const planned=weekDates.flatMap(d=>COMIDAS.map(c=>menuPlanned[d]?.[c]?1:0)).reduce((a,b)=>a+b,0)
              const menuComp=planned>0?Math.round(done/planned*100):null
              const res=await fetch('/api/analizar-progreso',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({metricas:data.metricas,workouts:data.workouts,menuCompliance:menuComp,goals:data.bodyGoal})})
              const json=await res.json()
              if(json.error) throw new Error(json.error)
              setAnalysisText(json.resumen)
            } catch(e){ setAnalysisError(e.message) }
            finally{ setAnalysisLoading(false) }
          }} disabled={analysisLoading} style={{...btnPrimary,opacity:analysisLoading?0.7:1,marginBottom:12,minHeight:44}}>
            {analysisLoading?'Analizando…':'🤖 Generar análisis'}
          </button>
          {analysisText && (
            <div>
              <div style={{background:dark?colors.inp:G[50],borderRadius:8,padding:'12px',fontSize:14,color:colors.txt,lineHeight:1.7,whiteSpace:'pre-wrap',marginBottom:10,border:`1px solid ${colors.border}`}}>{analysisText}</div>
              <button onClick={async()=>{ await saveAnalysis(analysisText,{n_metricas:data.metricas.length,n_workouts:data.workouts.length}); toast('Análisis guardado ✓'); setAnalysisText('') }} style={{...btnSec(dark),fontSize:12,padding:'5px 12px',minHeight:36}}>💾 Guardar análisis</button>
            </div>
          )}
          {(data.analyses||[]).length>0 && (
            <div style={{marginTop:16}}>
              <div style={{fontSize:12,fontWeight:600,color:colors.mut,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:8}}>Historial de análisis</div>
              {(data.analyses||[]).map(a=>(
                <div key={a.id} style={{...cardStyle(dark),marginBottom:8,background:dark?colors.sidebar:G[50]}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                    <span style={{fontSize:12,color:colors.mut}}>{new Date(a.created_at).toLocaleDateString('es-ES',{day:'2-digit',month:'short',year:'numeric'})}</span>
                    <IBtn onClick={()=>deleteAnalysis(a.id)} red>🗑️</IBtn>
                  </div>
                  <div style={{fontSize:13,color:colors.txt,lineHeight:1.6,whiteSpace:'pre-wrap'}}>{a.resumen}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:'1.5rem'}}>
        <div style={{...cardStyle(dark),textAlign:'center'}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:6}}>PESO ACTUAL</div>
          <div style={{fontSize:26,fontWeight:700,color:colors.txt}}>{ultima?.weight ? `${parseFloat(ultima.weight).toFixed(1)} kg` : '-'}</div>
          {ultima?.date && <div style={{fontSize:11,color:colors.mut,marginTop:4}}>{fmtShort(ultima.date)}</div>}
        </div>
        <div style={{...cardStyle(dark),textAlign:'center'}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:6}}>TENDENCIA</div>
          <div style={{fontSize:22,fontWeight:700,color:tendencia==null?colors.txt:tendencia>0?'#dc2626':'#16a34a'}}>
            {tendencia==null?'-':`${tendencia>0?'+':''}${tendencia} kg`}
          </div>
          <div style={{fontSize:10,color:colors.mut,marginTop:2}}>vs anterior</div>
          {diff30!=null && <>
            <div style={{fontSize:15,fontWeight:700,color:diff30>0?'#dc2626':'#16a34a',marginTop:6}}>{diff30>0?'+':''}{diff30} kg</div>
            <div style={{fontSize:10,color:colors.mut}}>vs hace 30 días</div>
          </>}
        </div>
        <div style={{...cardStyle(dark),textAlign:'center'}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:6}}>META</div>
          <div style={{fontSize:20,fontWeight:700,color:distMeta==null?colors.mut:Math.abs(distMeta)<0.5?'#16a34a':colors.txt}}>
            {meta != null ? `${meta} kg` : <span style={{fontSize:14,color:colors.mut}}>Sin fijar</span>}
          </div>
          {distMeta!=null && <div style={{fontSize:10,color:colors.mut,marginTop:2}}>{distMeta>0?`faltan ${distMeta} kg`:`excedida ${Math.abs(distMeta)} kg`}</div>}
        </div>
      </div>

      {meta != null && ultima?.weight && (
        <div style={{...cardStyle(dark),marginBottom:'1.5rem'}}>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:colors.mut,marginBottom:8}}>
            <span>Progreso hacia la meta</span>
            <span>{parseFloat(ultima.weight).toFixed(1)} kg → {meta} kg</span>
          </div>
          {(() => {
            const inicio = todas.length > 0 ? parseFloat(todas[0].weight) : parseFloat(ultima.weight)
            const actual = parseFloat(ultima.weight)
            const total  = Math.abs(inicio - meta)
            const hecho  = Math.abs(inicio - actual)
            const pct    = total > 0 ? Math.min(100, Math.round(hecho/total*100)) : 100
            const ok     = (meta < inicio && actual <= inicio) || (meta >= inicio && actual >= inicio)
            return (
              <div>
                <div style={{height:10,borderRadius:5,background:colors.border,overflow:'hidden'}}>
                  <div style={{height:'100%',width:`${pct}%`,background:ok?G[400]:'#dc2626',borderRadius:5,transition:'width 0.4s'}}/>
                </div>
                <div style={{fontSize:12,color:colors.sub,marginTop:6,textAlign:'right'}}>{pct}%</div>
              </div>
            )
          })()}
        </div>
      )}

      {todas.length > 0 && (
        <div style={{...cardStyle(dark),marginBottom:'1.5rem'}}>
          <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:12}}>
            {Object.entries(METRICAS).map(([k,v]) => {
              const hasData = todas.some(x => x[k] != null)
              return (
                <button key={k} onClick={()=>setMetricaKey(k)} style={{
                  padding:'4px 12px',borderRadius:20,cursor:'pointer',fontSize:12,fontWeight:metricaKey===k?600:400,
                  border:`2px solid ${metricaKey===k?v.color:'transparent'}`,
                  background:metricaKey===k?v.color+'22':colors.border,
                  color:metricaKey===k?v.color:colors.mut,
                  opacity:hasData?1:0.4, minHeight:30,
                }}>
                  {v.label}
                </button>
              )
            })}
          </div>
          <div style={{display:'flex',gap:6,marginBottom:16}}>
            {Object.keys(RANGOS).map(r => (
              <button key={r} onClick={()=>setRango(r)} style={{
                padding:'4px 12px',borderRadius:6,border:'none',cursor:'pointer',fontSize:12,fontWeight:rango===r?600:400,
                background:rango===r?G[600]:colors.border,
                color:rango===r?'white':colors.mut, minHeight:30,
              }}>
                {r}
              </button>
            ))}
          </div>
          {filtradas.length < 2 ? (
            <div style={{padding:'2rem',textAlign:'center',color:colors.mut,fontSize:13}}>
              Añade más mediciones para ver la evolución en este rango
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={conMedia} margin={{top:5,right:10,left:-10,bottom:5}}>
                <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d4030':'#e5f0d8'}/>
                <XAxis dataKey="date" tick={{fontSize:10,fill:colors.mut}} tickFormatter={d=>{ const dt=new Date(d+'T12:00:00'); return `${dt.getDate()}/${dt.getMonth()+1}` }}/>
                <YAxis tick={{fontSize:10,fill:colors.mut}} domain={['auto','auto']} unit={m.unit}/>
                <Tooltip contentStyle={{background:colors.card,border:`1px solid ${colors.border}`,borderRadius:8,fontSize:12,padding:'6px 10px'}} labelFormatter={d=>fmtShort(d)} formatter={(v,name)=>[v!=null?`${parseFloat(v).toFixed(m.decimals)}${m.unit}`:'-', name==='_avg'?'Media 7d':m.label]}/>
                <Line type="monotone" dataKey={metricaKey} stroke={m.color} strokeWidth={2} dot={{r:3,fill:m.color,strokeWidth:0}} connectNulls name={m.label}/>
                {filtradas.length >= 3 && <Line type="monotone" dataKey="_avg" stroke={m.color} strokeWidth={1.5} strokeDasharray="5 3" dot={false} connectNulls name="Media 7d"/>}
                {metricaKey==='weight' && meta != null && (
                  <ReferenceLine y={meta} stroke="#16a34a" strokeDasharray="6 3" label={{value:`Meta ${meta} kg`,fill:'#16a34a',fontSize:10,position:'insideTopRight'}}/>
                )}
                {metricaKey==='body_fat' && metaGrasa != null && (
                  <ReferenceLine y={metaGrasa} stroke="#dc2626" strokeDasharray="6 3" label={{value:`Meta ${metaGrasa}%`,fill:'#dc2626',fontSize:10,position:'insideTopRight'}}/>
                )}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {todas.length === 0 && <EmptyState icon="⚖️" text="Sin mediciones aún" onAdd={()=>setModal({type:'metrica',defaultDate:T})} addLabel="+ Añadir medición"/>}

      {todas.length > 0 && (
        <div>
          <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:10,textTransform:'uppercase',letterSpacing:'0.06em'}}>Historial</div>
          {[...todas].reverse().map(med => (
            <div key={med.id} style={{...cardStyle(dark),marginBottom:8,display:'flex',alignItems:'center',gap:12}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                  <span style={{fontSize:15,fontWeight:600,color:colors.txt}}>{parseFloat(med.weight).toFixed(1)} kg</span>
                  {med.body_fat    != null && <span style={{fontSize:12,color:colors.mut}}>Grasa {med.body_fat}%</span>}
                  {med.muscle_mass != null && <span style={{fontSize:12,color:colors.mut}}>Músculo {med.muscle_mass}%</span>}
                  {med.water       != null && <span style={{fontSize:12,color:colors.mut}}>Agua {med.water}%</span>}
                  {med.body_score  != null && <span style={{fontSize:12,color:'#059669',fontWeight:600}}>★ {med.body_score}/100</span>}
                </div>
                <div style={{fontSize:12,color:colors.mut,marginTop:2}}>{fmtFull(med.date)}{med.measured_at ? ` · ${med.measured_at.slice(0,5)}h` : ''}{med.notes&&` · ${med.notes}`}</div>
              </div>
              <div style={{display:'flex',gap:4,flexShrink:0}}>
                <IBtn onClick={()=>setModal({type:'metrica',edit:med})}>✏️</IBtn>
                <IBtn onClick={()=>deleteMetrica(med.id)} red>🗑️</IBtn>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
