import { useState, useEffect } from 'react'
import { useDark, th, cardStyle, btnSec, btnPrimary } from '../../../lib/theme'
import { G, COMIDAS, COMIDAS_COL } from '../../../lib/constants'
import { getWeekDates, fmtShort, todayISO } from '../../../lib/utils'
import { IBtn, FF } from '../../shared'

const DIAS_C = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']

export default function MenuTab({ data, T, setMeal, setWeekNotes, toggleMealDone, saveDietPrefs, toast }) {
  const dark=useDark(); const colors=th(dark)
  const [wOff, setWOff]       = useState(0)
  const [editing, setEditing] = useState(null)
  const [editVal, setEditVal] = useState('')
  const [notesVal, setNotesVal] = useState(null)
  const [showPrefs, setShowPrefs] = useState(false)
  const [showLista, setShowLista] = useState(false)
  const [generando, setGenerando] = useState(false)
  const [listaLoading, setListaLoading] = useState(false)
  const [lista, setLista] = useState(null)
  const [prefForm, setPrefForm] = useState(null)

  const allDates = getWeekDates(wOff)
  const dates    = allDates.slice(0, 5)
  const monday   = dates[0]

  useEffect(()=>{ setNotesVal(data.weekNotes?.[monday]||'') }, [monday, data.weekNotes])
  useEffect(()=>{ if(data.dietPrefs) setPrefForm({...data.dietPrefs}) }, [data.dietPrefs])

  const comidaDone    = dates.flatMap(d=>COMIDAS.map(c=>data.menuDone?.[d]?.[c]?1:0)).reduce((a,b)=>a+b,0)
  const comidaPlanned = dates.flatMap(d=>COMIDAS.map(c=>data.menu[d]?.[c]?1:0)).reduce((a,b)=>a+b,0)
  const compliance    = comidaPlanned>0 ? Math.round(comidaDone/comidaPlanned*100) : 0

  const copiarSemana = async () => {
    const prev=getWeekDates(wOff-1); let count=0
    for (let i=0;i<5;i++) for (const comida of COMIDAS) {
      const srcVal=data.menu[prev[i]]?.[comida]
      if (srcVal&&!data.menu[dates[i]]?.[comida]) { await setMeal(dates[i],comida,srcVal,true); count++ }
    }
    toast(count>0?`${count} comidas copiadas ✓`:'Sin novedades para copiar')
  }

  const generarMenu = async () => {
    setGenerando(true)
    try {
      const res=await fetch('/api/generar-menu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'menu',prefs:data.dietPrefs,weekDates:dates})})
      const json=await res.json()
      if(json.error) throw new Error(json.error)
      for (const [date,comidas] of Object.entries(json.menu||{}))
        for (const [col,val] of Object.entries(comidas))
          await setMeal(date,col.charAt(0).toUpperCase()+col.slice(1),val,true)
      toast('Menú generado con IA ✓')
    } catch(e){ toast('Error: '+e.message) }
    finally{ setGenerando(false) }
  }

  const generarLista = async () => {
    setListaLoading(true)
    try {
      const menuStr=dates.map(d=>{const m=data.menu[d]||{}; return `${fmtShort(d)}: D:${m.Desayuno||'-'} | A:${m.Almuerzo||'-'} | M:${m.Merienda||'-'} | C:${m.Cena||'-'}`}).join('\n')
      const res=await fetch('/api/generar-menu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'lista',menuStr,prefs:data.dietPrefs})})
      const json=await res.json()
      if(json.error) throw new Error(json.error)
      setLista(json.categorias||[])
    } catch(e){ toast('Error: '+e.message) }
    finally{ setListaLoading(false) }
  }

  const startEdit=(date,meal)=>{ setEditing({date,meal}); setEditVal(data.menu[date]?.[meal]||'') }
  const commit=(date,meal)=>{ setMeal(date,meal,editVal.trim()); setEditing(null) }
  const wLabel=wOff===0?'Esta semana':wOff>0?`+${wOff} sem.`:`${Math.abs(wOff)} sem. atrás`
  const saveNotes=()=>{ setWeekNotes(monday, notesVal); toast('Notas guardadas ✓') }
  const setP=(k,v)=>setPrefForm(f=>({...(f||{}), [k]:v}))

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1rem',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Dieta semanal</h1>
          <div style={{display:'flex',alignItems:'center',gap:12,marginTop:4,flexWrap:'wrap'}}>
            <p style={{color:colors.mut,fontSize:14,margin:0}}>Lunes a viernes</p>
            {comidaPlanned>0 && (
              <span style={{fontSize:13,fontWeight:600,color:compliance>=80?G[400]:'#d97706'}}>
                {compliance}% cumplimiento ({comidaDone}/{comidaPlanned})
              </span>
            )}
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}>
          <button onClick={()=>setShowLista(v=>!v)} style={{...btnSec(dark),padding:'6px 10px',fontSize:12,minHeight:36}}>🛒 Lista</button>
          <button onClick={generarMenu} disabled={generando} style={{...btnSec(dark),padding:'6px 10px',fontSize:12,opacity:generando?0.7:1,minHeight:36}}>{generando?'Generando…':'✨ Generar IA'}</button>
          <button onClick={copiarSemana} style={{...btnSec(dark),padding:'6px 10px',fontSize:12,minHeight:36}}>📋 Copiar</button>
          <IBtn onClick={()=>setWOff(w=>w-1)}>◀</IBtn>
          <span style={{fontSize:14,color:colors.sub,minWidth:90,textAlign:'center'}}>{wLabel}</span>
          <IBtn onClick={()=>setWOff(w=>w+1)}>▶</IBtn>
          {wOff!==0&&<button onClick={()=>setWOff(0)} style={{...btnSec(dark),minHeight:36}}>Hoy</button>}
        </div>
      </div>

      {showLista && (
        <div style={{...cardStyle(dark),marginBottom:'1.25rem'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
            <div style={{fontSize:14,fontWeight:600,color:colors.txt}}>🛒 Lista de la compra</div>
            <button onClick={generarLista} disabled={listaLoading} style={{...btnPrimary,fontSize:12,padding:'5px 12px',opacity:listaLoading?0.7:1,minHeight:36}}>{listaLoading?'Generando…':'Generar'}</button>
          </div>
          {lista && lista.map((cat,i)=>(
            <div key={i} style={{marginBottom:10}}>
              <div style={{fontSize:12,fontWeight:600,color:colors.sub,textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:4}}>{cat.nombre}</div>
              <ul style={{margin:0,paddingLeft:18}}>
                {cat.items.map((item,j)=><li key={j} style={{fontSize:13,color:colors.txt,marginBottom:2}}>{item}</li>)}
              </ul>
            </div>
          ))}
          {!lista && !listaLoading && <p style={{fontSize:13,color:colors.mut,margin:0}}>Haz clic en "Generar" para crear la lista de la compra.</p>}
        </div>
      )}

      <div style={{overflowX:'auto',borderRadius:12,border:`1px solid ${colors.border}`}}>
        <table style={{width:'100%',borderCollapse:'collapse',tableLayout:'fixed',minWidth:460}}>
          <colgroup><col style={{width:80}}/>{dates.map((_,i)=><col key={i}/>)}</colgroup>
          <thead>
            <tr>
              <th style={{background:G[600],padding:'8px',textAlign:'left'}}></th>
              {dates.map((d,i)=>{
                const isT=d===T; const dt=new Date(d+'T12:00:00')
                const dayDone=COMIDAS.filter(c=>data.menuDone?.[d]?.[c]).length
                const dayPlan=COMIDAS.filter(c=>data.menu[d]?.[c]).length
                return <th key={d} style={{padding:'8px 4px',background:isT?G[400]:G[600],color:isT?G[900]:G[100],textAlign:'center',border:`1px solid ${G[800]}30`}}>
                  <div style={{fontSize:11}}>{DIAS_C[i]}</div>
                  <div style={{fontSize:16,fontWeight:700}}>{dt.getDate()}</div>
                  {dayPlan>0&&<div style={{fontSize:10,opacity:0.85}}>{dayDone}/{dayPlan} ✓</div>}
                </th>
              })}
            </tr>
          </thead>
          <tbody>
            {COMIDAS.map(meal=>(
              <tr key={meal}>
                <td style={{background:dark?colors.inp:G[50],padding:'6px 8px',fontWeight:600,color:colors.mut,fontSize:11,textTransform:'uppercase',letterSpacing:'0.04em',border:`1px solid ${colors.border}`}}>{meal}</td>
                {dates.map(d=>{
                  const isT=d===T,isEd=editing?.date===d&&editing?.meal===meal
                  const val=data.menu[d]?.[meal], isDone=data.menuDone?.[d]?.[meal]
                  const cellBg=isDone?(dark?'rgba(60,140,60,0.25)':'rgba(80,180,80,0.12)'):isT?(dark?`${colors.inp}88`:`${G[50]}99`):(dark?colors.card:'white')
                  return <td key={d} style={{background:cellBg,border:`1px solid ${colors.border}`,padding:4,verticalAlign:'top',transition:'background 0.2s'}}>
                    {isEd ? (
                      <div>
                        <input value={editVal} onChange={e=>setEditVal(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')commit(d,meal);if(e.key==='Escape')setEditing(null)}} style={{width:'100%',fontSize:12,padding:'3px 6px',borderRadius:4}} autoFocus/>
                        <div style={{display:'flex',gap:2,marginTop:3}}>
                          <button onClick={()=>commit(d,meal)} style={{flex:1,background:G[400],color:'white',border:'none',borderRadius:3,cursor:'pointer',fontSize:11,padding:'2px 0',minHeight:24}}>✓</button>
                          <button onClick={()=>setEditing(null)} style={{flex:1,background:'transparent',border:`1px solid ${colors.border}`,borderRadius:3,cursor:'pointer',color:colors.sub,fontSize:11,padding:'2px 0',minHeight:24}}>✗</button>
                        </div>
                      </div>
                    ) : (
                      <div style={{position:'relative'}}>
                        <div onClick={()=>startEdit(d,meal)} style={{cursor:'pointer',padding:'5px 24px 5px 6px',minHeight:36,borderRadius:4,fontSize:12,color:val?colors.txt:colors.mut,lineHeight:1.4}}>
                          {val||'＋'}
                        </div>
                        {val && (
                          <button onClick={e=>{e.stopPropagation();toggleMealDone(d,meal)}} style={{position:'absolute',top:4,right:4,width:18,height:18,borderRadius:'50%',border:`2px solid ${isDone?G[400]:colors.mut}`,background:isDone?G[400]:'transparent',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:800,color:isDone?'white':colors.mut,padding:0}}>
                            {isDone?'✓':''}
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{...cardStyle(dark),marginTop:'1.25rem'}}>
        <div style={{fontSize:12,fontWeight:600,color:colors.sub,marginBottom:8,textTransform:'uppercase',letterSpacing:'0.06em'}}>📝 Notas de la semana</div>
        <textarea value={notesVal??''} onChange={e=>setNotesVal(e.target.value)} onBlur={saveNotes} placeholder="Anotaciones sobre la dieta esta semana..." style={{width:'100%',minHeight:70,fontSize:13,resize:'vertical',padding:'8px 10px',borderRadius:6,border:`1px solid ${colors.border}`,background:colors.inp,color:colors.txt,fontFamily:'inherit',boxSizing:'border-box'}}/>
        <p style={{fontSize:11,color:colors.mut,margin:'4px 0 0'}}>Se guarda automáticamente al salir del campo</p>
      </div>

      <div style={{...cardStyle(dark),marginTop:'1.25rem'}}>
        <button onClick={()=>setShowPrefs(v=>!v)} style={{display:'flex',alignItems:'center',justifyContent:'space-between',width:'100%',border:'none',background:'none',cursor:'pointer',padding:0,minHeight:36}}>
          <div style={{fontSize:13,fontWeight:600,color:colors.sub,textTransform:'uppercase',letterSpacing:'0.06em'}}>🥦 Preferencias de dieta</div>
          <span style={{color:colors.mut,fontSize:14}}>{showPrefs?'▲':'▼'}</span>
        </button>
        {showPrefs && (
          <div style={{marginTop:12}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <FF label="Tipo de dieta">
                <input value={prefForm?.tipo_dieta||''} onChange={e=>setP('tipo_dieta',e.target.value)} placeholder="mediterránea, hiperproteica…" style={{width:'100%'}}/>
              </FF>
              <FF label="Nº de comidas/día">
                <input type="number" min="2" max="6" value={prefForm?.n_comidas||4} onChange={e=>setP('n_comidas',e.target.value)} style={{width:'100%'}}/>
              </FF>
            </div>
            <FF label="Alimentos excluidos">
              <input value={prefForm?.excluidos||''} onChange={e=>setP('excluidos',e.target.value)} placeholder="Ej: marisco, nueces, gluten…" style={{width:'100%'}}/>
            </FF>
            <FF label="Notas extra para la IA">
              <textarea value={prefForm?.notas||''} onChange={e=>setP('notas',e.target.value)} placeholder="Ej: prefiero cenas ligeras, no me gusta el picante…" style={{width:'100%',minHeight:60}}/>
            </FF>
            <button onClick={()=>saveDietPrefs(prefForm||{})} style={{...btnPrimary,minHeight:44}}>💾 Guardar preferencias</button>
          </div>
        )}
      </div>
    </div>
  )
}
