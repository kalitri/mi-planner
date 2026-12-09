import { useState } from 'react'
import { useDark, th, cardStyle, btnSec, btnPrimary } from '../../../lib/theme'
import { GASTO_CATS, MESES } from '../../../lib/constants'
import { fmtShort } from '../../../lib/utils'
import { EmptyState, IBtn } from '../../shared'

export default function MovimientosTab({ data, T, setModal, deleteGasto }) {
  const dark=useDark(); const colors=th(dark)
  const now=new Date()
  const [mesIdx, setMesIdx]=useState(now.getMonth())
  const [anioIdx, setAnioIdx]=useState(now.getFullYear())

  const mesStr=`${anioIdx}-${String(mesIdx+1).padStart(2,'0')}`
  const gastosDelMes=(data.gastos||[]).filter(g=>g.date?.startsWith(mesStr))

  const prevMes=()=>{ if(mesIdx===0){setMesIdx(11);setAnioIdx(a=>a-1)}else setMesIdx(m=>m-1) }
  const nextMes=()=>{ if(mesIdx===11){setMesIdx(0);setAnioIdx(a=>a+1)}else setMesIdx(m=>m+1) }

  return (
    <div style={{maxWidth:700}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Movimientos</h1>
          <p style={{color:colors.mut,fontSize:14,marginTop:4}}>Todos tus gastos registrados</p>
        </div>
        <button onClick={()=>setModal({type:'gasto'})} style={{...btnPrimary,minHeight:44}}>+ Añadir gasto</button>
      </div>

      {/* Nav mes */}
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:'1.5rem'}}>
        <button onClick={prevMes} style={{...btnSec(dark),padding:'6px 14px',minHeight:44}}>◀</button>
        <span style={{fontSize:18,fontWeight:600,color:colors.txt,minWidth:160,textAlign:'center'}}>{MESES[mesIdx]} {anioIdx}</span>
        <button onClick={nextMes} style={{...btnSec(dark),padding:'6px 14px',minHeight:44}}>▶</button>
      </div>

      {gastosDelMes.length===0 && <EmptyState icon="💰" text="Sin gastos este mes" onAdd={()=>setModal({type:'gasto'})} addLabel="+ Añadir gasto"/>}
      {[...gastosDelMes].sort((a,b)=>b.date.localeCompare(a.date)).map(g=>{
        const cat=GASTO_CATS[g.category||'otros']||GASTO_CATS.otros
        return (
          <div key={g.id} style={{...cardStyle(dark),marginBottom:8,display:'flex',alignItems:'center',gap:12,borderLeft:`4px solid ${cat.color}`,borderRadius:'0 12px 12px 0'}}>
            <span style={{fontSize:20,flexShrink:0}}>{cat.emoji}</span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:14,fontWeight:500,color:colors.txt,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{g.description}</div>
              <div style={{fontSize:12,color:colors.mut}}>{fmtShort(g.date)}{g.notes&&` · ${g.notes}`}</div>
            </div>
            <span style={{fontSize:16,fontWeight:700,color:'#dc2626',flexShrink:0}}>{parseFloat(g.amount).toFixed(2)}€</span>
            <div style={{display:'flex',gap:4,flexShrink:0}}>
              <IBtn onClick={()=>setModal({type:'gasto',edit:g})}>✏️</IBtn>
              <IBtn onClick={()=>deleteGasto(g.id)} red>🗑️</IBtn>
            </div>
          </div>
        )
      })}
    </div>
  )
}
