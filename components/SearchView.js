import { useState } from 'react'
import { useDark, th, cardStyle } from '../lib/theme'
import { CATEGORIAS } from '../lib/constants'
import { fmtShort } from '../lib/utils'
import { IBtn, Muted, EmptyState } from './shared'

export default function SearchView({ data, setModal, initialQuery = '' }) {
  const dark=useDark(); const colors=th(dark)
  const [query, setQuery] = useState(initialQuery)
  const q = query.trim().toLowerCase()

  const results = q ? [
    ...data.eventos.filter(e=>!e.recurrente&&(e.title?.toLowerCase().includes(q)||e.place?.toLowerCase().includes(q)||e.notes?.toLowerCase().includes(q))).map(e=>({...e,_tipo:'evento'})),
    ...data.quedadas.filter(x=>x.title?.toLowerCase().includes(q)||x.place?.toLowerCase().includes(q)||x.people?.toLowerCase().includes(q)).map(x=>({...x,_tipo:'quedada'})),
    ...data.tareas.filter(t=>t.text?.toLowerCase().includes(q)).map(t=>({...t,_tipo:'tarea'})),
    ...data.gastos.filter(g=>g.description?.toLowerCase().includes(q)||g.notes?.toLowerCase().includes(q)).map(g=>({...g,_tipo:'gasto'})),
  ] : []

  return (
    <div style={{maxWidth:700}}>
      <h1 style={{fontSize:26,fontWeight:600,color:colors.txt,marginBottom:'1rem'}}>Buscar</h1>
      <input
        value={query}
        onChange={e=>setQuery(e.target.value)}
        placeholder="Busca eventos, quedadas, tareas, gastos..."
        style={{width:'100%',marginBottom:'1.5rem',fontSize:16,padding:'10px 16px'}}
        autoFocus
      />
      {!q && <Muted>Escribe para buscar en todos tus datos</Muted>}
      {q&&results.length===0&&<EmptyState icon="🔍" text="Sin resultados para esta búsqueda"/>}
      {results.length>0&&(
        <div>
          <div style={{fontSize:12,color:colors.mut,marginBottom:12}}>{results.length} resultado{results.length>1?'s':''}</div>
          {results.map(r=>{
            const cat=r._tipo==='evento'?(CATEGORIAS[r.categoria||'general']||CATEGORIAS.general):null
            return (
              <div key={`${r._tipo}-${r.id}`} style={{...cardStyle(dark),marginBottom:10,display:'flex',alignItems:'center',gap:12}}>
                <span style={{fontSize:20,flexShrink:0}}>{r._tipo==='evento'?cat.emoji:r._tipo==='quedada'?'👥':r._tipo==='gasto'?'💰':'✅'}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:500,color:colors.txt,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.title||r.text||r.description}</div>
                  <div style={{fontSize:12,color:colors.mut}}>
                    {r._tipo==='tarea'?'Tarea':r._tipo==='gasto'?`Gasto${r.amount?` · ${parseFloat(r.amount).toFixed(2)}€`:''}`:
                     `${r._tipo==='evento'?'Evento':'Quedada'}${r.date?` · ${fmtShort(r.date)}`:''}`}
                    {r.place&&` · 📍 ${r.place}`}
                  </div>
                </div>
                {r._tipo!=='tarea'&&<IBtn onClick={()=>setModal({type:r._tipo==='gasto'?'gasto':r._tipo,edit:r})}>✏️</IBtn>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
