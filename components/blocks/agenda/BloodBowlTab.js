import { useDark, th, cardStyle, btnPrimary } from '../../../lib/theme'
import { CATEGORIAS } from '../../../lib/constants'
import { fmtShort } from '../../../lib/utils'
import { GLabel, EmptyState, IBtn, Chip } from '../../shared'

function TorneoRow({ t, T, onToggleRegistered, onTogglePaid, onEdit, onDel }) {
  const dark=useDark(); const colors=th(dark)
  const past = t.date < T
  const bbColor = CATEGORIAS.bloodbowl.color
  return (
    <div style={{...cardStyle(dark),marginBottom:8,opacity:past?0.6:1,borderLeft:`4px solid ${bbColor}`,borderRadius:'0 12px 12px 0'}}>
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:15,fontWeight:600,color:colors.txt,marginBottom:6}}>{t.name}</div>
          <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:8}}>
            <Chip icon="📅">{fmtShort(t.date)}</Chip>
            {t.location&&<Chip icon="📍">{t.location}</Chip>}
            {t.race&&<Chip icon="🏈">{t.race}</Chip>}
          </div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button
              onClick={()=>onToggleRegistered(t.id,t.registered)}
              style={{padding:'4px 14px',borderRadius:20,border:'none',cursor:'pointer',fontSize:12,fontWeight:600,minHeight:30,
                background:t.registered?'#dcfce7':'#f3f4f6',color:t.registered?'#16a34a':'#6b7280'}}
            >
              {t.registered?'✓ Apuntado':'Apuntado'}
            </button>
            <button
              onClick={()=>onTogglePaid(t.id,t.paid)}
              style={{padding:'4px 14px',borderRadius:20,border:'none',cursor:'pointer',fontSize:12,fontWeight:600,minHeight:30,
                background:t.paid?'#dbeafe':'#f3f4f6',color:t.paid?'#1d4ed8':'#6b7280'}}
            >
              {t.paid?'✓ Pagado':'Pagado'}
            </button>
          </div>
          {t.notes&&<div style={{fontSize:12,color:colors.mut,marginTop:6,fontStyle:'italic'}}>{t.notes}</div>}
        </div>
        <div style={{display:'flex',gap:4,flexShrink:0}}>
          <IBtn onClick={onEdit}>✏️</IBtn>
          <IBtn onClick={onDel} red>🗑️</IBtn>
        </div>
      </div>
    </div>
  )
}

export default function BloodBowlTab({ data, T, setModal, bbTournaments, toggleBBField, deleteBBTournament }) {
  const dark=useDark(); const colors=th(dark)
  const bbColor = CATEGORIAS.bloodbowl.color

  const sorted   = [...bbTournaments].sort((a,b)=>a.date.localeCompare(b.date))
  const upcoming = sorted.filter(t=>t.date>=T)
  const past     = sorted.filter(t=>t.date<T)

  const registeredCount = bbTournaments.filter(t=>t.registered).length
  const unpaidCount     = bbTournaments.filter(t=>t.registered&&!t.paid).length

  const bbEvents   = data.eventos.filter(e=>e.categoria==='bloodbowl')
  const bbEventsUp = bbEvents.filter(e=>e.date>=T).length

  return (
    <div style={{maxWidth:700}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:600,color:colors.txt}}>Blood Bowl 🏈</h1>
          <p style={{color:colors.mut,fontSize:14,marginTop:4}}>Mis torneos de fin de semana</p>
        </div>
        <button onClick={()=>setModal({type:'bbtorneo'})} style={{...btnPrimary,minHeight:44}}>+ Añadir torneo</button>
      </div>

      {/* Stats torneos */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:'1.5rem'}}>
        <div style={{...cardStyle(dark),borderLeft:`4px solid ${bbColor}`}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:4}}>APUNTADO</div>
          <div style={{fontSize:26,fontWeight:700,color:bbColor}}>{registeredCount}</div>
          <div style={{fontSize:12,color:colors.mut}}>torneos apuntados</div>
        </div>
        <div style={{...cardStyle(dark),borderLeft:'4px solid #ef4444'}}>
          <div style={{fontSize:11,color:colors.mut,fontWeight:600,marginBottom:4}}>SIN PAGAR</div>
          <div style={{fontSize:26,fontWeight:700,color:'#ef4444'}}>{unpaidCount}</div>
          <div style={{fontSize:12,color:colors.mut}}>apuntados sin pagar</div>
        </div>
      </div>

      {/* Lista torneos */}
      {bbTournaments.length===0&&<EmptyState icon="🏈" text="No hay torneos de Blood Bowl todavía" onAdd={()=>setModal({type:'bbtorneo'})} addLabel="+ Añadir torneo"/>}
      {upcoming.length>0&&<><GLabel>Próximos ({upcoming.length})</GLabel>{upcoming.map(t=>(
        <TorneoRow key={t.id} t={t} T={T}
          onToggleRegistered={(id,v)=>toggleBBField(id,'registered',v)}
          onTogglePaid={(id,v)=>toggleBBField(id,'paid',v)}
          onEdit={()=>setModal({type:'bbtorneo',edit:t})}
          onDel={()=>deleteBBTournament(t.id)}
        />
      ))}</>}
      {past.length>0&&<><GLabel>Pasados</GLabel>{past.map(t=>(
        <TorneoRow key={t.id} t={t} T={T}
          onToggleRegistered={(id,v)=>toggleBBField(id,'registered',v)}
          onTogglePaid={(id,v)=>toggleBBField(id,'paid',v)}
          onEdit={()=>setModal({type:'bbtorneo',edit:t})}
          onDel={()=>deleteBBTournament(t.id)}
        />
      ))}</>}

      {/* Stats partidas BB de dv_events */}
      {bbEvents.length>0&&(
        <div style={{marginTop:24}}>
          <GLabel>Estadísticas partidas</GLabel>
          <div style={{...cardStyle(dark),borderLeft:`4px solid ${bbColor}`}}>
            <div style={{display:'flex',gap:32}}>
              <div>
                <div style={{fontSize:11,color:colors.mut,fontWeight:600}}>TOTAL PARTIDAS</div>
                <div style={{fontSize:28,fontWeight:700,color:bbColor}}>{bbEvents.length}</div>
              </div>
              <div>
                <div style={{fontSize:11,color:colors.mut,fontWeight:600}}>PRÓXIMAS</div>
                <div style={{fontSize:28,fontWeight:700,color:bbColor}}>{bbEventsUp}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
