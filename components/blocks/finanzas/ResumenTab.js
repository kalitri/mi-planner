import { useState } from 'react'
import { useDark, th, cardStyle, btnSec } from '../../../lib/theme'
import { GASTO_CATS, MESES } from '../../../lib/constants'

export default function ResumenTab({ data }) {
  const dark=useDark(); const colors=th(dark)
  const now=new Date()
  const [mesIdx, setMesIdx]=useState(now.getMonth())
  const [anioIdx, setAnioIdx]=useState(now.getFullYear())

  const mesStr=`${anioIdx}-${String(mesIdx+1).padStart(2,'0')}`
  const gastosDelMes=(data.gastos||[]).filter(g=>g.date?.startsWith(mesStr))
  const totalGastos=gastosDelMes.reduce((acc,g)=>acc+(parseFloat(g.amount)||0),0)
  const mayorGasto=gastosDelMes.length>0?Math.max(...gastosDelMes.map(g=>parseFloat(g.amount)||0)):0

  const porCat={}
  gastosDelMes.forEach(g=>{ const c=g.category||'otros'; porCat[c]=(porCat[c]||0)+(parseFloat(g.amount)||0) })
  const maxCat=Math.max(1,...Object.values(porCat))

  const prevMes=()=>{ if(mesIdx===0){setMesIdx(11);setAnioIdx(a=>a-1)}else setMesIdx(m=>m-1) }
  const nextMes=()=>{ if(mesIdx===11){setMesIdx(0);setAnioIdx(a=>a+1)}else setMesIdx(m=>m+1) }

  return (
    <div style={{maxWidth:700}}>
      <div style={{marginBottom:'1.5rem'}}>
        <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Resumen del mes</h1>
        <p style={{color:colors.mut,fontSize:14,marginTop:4}}>Visión general de tus finanzas</p>
      </div>

      {/* Nav mes */}
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:'1.5rem'}}>
        <button onClick={prevMes} style={{...btnSec(dark),padding:'6px 14px',minHeight:44}}>◀</button>
        <span style={{fontSize:18,fontWeight:600,color:colors.txt,minWidth:160,textAlign:'center'}}>{MESES[mesIdx]} {anioIdx}</span>
        <button onClick={nextMes} style={{...btnSec(dark),padding:'6px 14px',minHeight:44}}>▶</button>
      </div>

      {/* Cards resumen */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:'1.5rem'}}>
        <div style={{...cardStyle(dark),textAlign:'center'}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:6}}>INGRESOS</div>
          <div style={{fontSize:22,fontWeight:700,color:'#16a34a'}}>—</div>
          <div style={{fontSize:11,color:colors.mut,marginTop:4}}>Sin datos</div>
        </div>
        <div style={{...cardStyle(dark),textAlign:'center'}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:6}}>GASTOS</div>
          <div style={{fontSize:26,fontWeight:700,color:'#dc2626'}}>{totalGastos.toFixed(2)}€</div>
          <div style={{fontSize:11,color:colors.mut,marginTop:4}}>{gastosDelMes.length} registros</div>
        </div>
        <div style={{...cardStyle(dark),textAlign:'center'}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:6}}>MAYOR GASTO</div>
          <div style={{fontSize:22,fontWeight:700,color:colors.txt}}>{mayorGasto>0?`${mayorGasto.toFixed(2)}€`:'—'}</div>
        </div>
      </div>

      {/* Por categoría */}
      {gastosDelMes.length>0 ? (
        <div style={cardStyle(dark)}>
          <div style={{fontSize:13,fontWeight:600,color:colors.sub,marginBottom:12}}>Desglose por categoría</div>
          {Object.entries(GASTO_CATS).filter(([k])=>porCat[k]>0).sort((a,b)=>(porCat[b[0]]||0)-(porCat[a[0]]||0)).map(([k,v])=>(
            <div key={k} style={{marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:13,color:colors.txt,marginBottom:4}}>
                <span>{v.emoji} {v.label}</span>
                <span style={{fontWeight:600,color:v.color}}>{(porCat[k]||0).toFixed(2)}€</span>
              </div>
              <div style={{height:6,borderRadius:3,background:colors.border,overflow:'hidden'}}>
                <div style={{height:'100%',width:`${((porCat[k]||0)/maxCat)*100}%`,background:v.color,borderRadius:3}}/>
              </div>
              <div style={{fontSize:11,color:colors.mut,marginTop:3,textAlign:'right'}}>
                {Math.round((porCat[k]||0)/totalGastos*100)}% del total
              </div>
            </div>
          ))}
          <div style={{borderTop:`1px solid ${colors.border}`,paddingTop:12,marginTop:4,display:'flex',justifyContent:'space-between',fontSize:13,fontWeight:600}}>
            <span style={{color:colors.sub}}>Total gastos</span>
            <span style={{color:'#dc2626'}}>{totalGastos.toFixed(2)}€</span>
          </div>
        </div>
      ) : (
        <div style={{textAlign:'center',padding:'3rem',color:colors.mut}}>
          <div style={{fontSize:48,marginBottom:12}}>💰</div>
          <p style={{margin:0,fontSize:15}}>Sin gastos registrados este mes</p>
        </div>
      )}
    </div>
  )
}
