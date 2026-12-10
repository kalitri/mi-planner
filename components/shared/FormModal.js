import { useState } from 'react'
import { useDark, th, btnSec, btnPrimary } from '../../lib/theme'
import { G, CATEGORIAS, GASTO_CATS, WORKOUT_TIPOS } from '../../lib/constants'
import { todayISO } from '../../lib/utils'
import { FF } from './index'

export default function FormModal({ modal, close, saveEvento, saveQuedada, saveGasto, saveMetrica, saveBodyGoal, saveWorkout, saveBBTournament, isMobile }) {
  const dark=useDark(); const colors=th(dark)
  const isEdit=!!modal.edit, isEvento=modal.type==='evento', isGasto=modal.type==='gasto'
  const isMetrica=modal.type==='metrica', isBodyGoal=modal.type==='bodygoal', isWorkout=modal.type==='workout'
  const isBBTorneo=modal.type==='bbtorneo'
  const T=todayISO()
  const [form, setForm]=useState(
    isWorkout ? (modal.edit ? modal.edit : {date:modal.defaultDate||T,started_at:'',tipo:'correr',distancia_km:'',duracion_min:'',kcal_activas:'',ritmo_medio_str:'',fc_media:'',fc_max:'',pasos:'',_zonas:{z1:'',z2:'',z3:'',z4:'',z5:''},_imageFile:null,notes:''})
    : isBBTorneo ? (modal.edit ? {...modal.edit} : {name:'',date:modal.defaultDate||T,location:'',race:'',registered:false,paid:false,notes:''})
    : modal.edit ? {...modal.edit} : {
      title:'',date:modal.defaultDate||T,time:'',place:'',notes:'',
      people:'',status:'pendiente',
      categoria:modal.defaultCategoria||'general',
      description:'',amount:'',category:'otros'
    }
  )
  const [saving, setSaving]=useState(false)
  const [saveError, setSaveError]=useState(null)
  const set=(k,v)=>setForm(f=>({...f,[k]:v}))
  const setZona=(k,v)=>setForm(f=>({...f,_zonas:{...(f._zonas||{}), [k]:v}}))

  const submit=async()=>{
    setSaving(true); setSaveError(null)
    try {
      if(isWorkout){
        if(!form.date) return setSaving(false)
        await saveWorkout({...form})
      } else if(isMetrica){
        if(!form.weight)return setSaving(false)
        await saveMetrica({...form})
      } else if(isBodyGoal){
        await saveBodyGoal({...form})
      } else if(isGasto){
        if(!form.description?.trim())return setSaving(false)
        const gp={description:form.description,amount:form.amount,category:form.category||'otros',date:form.date,notes:form.notes||null}
        if(form.id)gp.id=form.id
        await saveGasto(gp)
      } else if(isBBTorneo){
        if(!form.name?.trim())return setSaving(false)
        await saveBBTournament({...form})
      } else {
        if(!form.title.trim())return setSaving(false)
        const payload={title:form.title,date:form.date,time:form.time||null,place:form.place||null,notes:form.notes||null}
        if(isEvento){ const ep={...payload,categoria:form.categoria||'general'}; if(form.id)ep.id=form.id; await saveEvento(ep) }
        else { const qp={...payload,people:form.people||null,status:form.status||'pendiente'}; if(form.id)qp.id=form.id; await saveQuedada(qp) }
      }
      close()
    } catch(err){ setSaveError(err.message||'Error al guardar') }
    finally{ setSaving(false) }
  }

  const tipoLabel=isWorkout?'entrenamiento':isMetrica?'medición':isBodyGoal?'meta':isGasto?'gasto':isBBTorneo?'torneo BB':isEvento?'evento':'quedada'

  return (
    <div style={{background:colors.card,borderRadius:isMobile?'16px 16px 0 0':16,padding:'1.5rem',width:isMobile?'100%':420,maxWidth:isMobile?'100%':'95vw',border:`1px solid ${colors.border}`,maxHeight:'90vh',overflowY:'auto'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1.25rem'}}>
        <h2 style={{fontSize:18,fontWeight:600,color:colors.txt}}>{isEdit?'Editar':'Nuevo'} {tipoLabel}</h2>
        <button onClick={close} style={{border:'none',background:'none',cursor:'pointer',fontSize:22,color:colors.mut,lineHeight:1,minWidth:36,minHeight:36}}>×</button>
      </div>

      {isWorkout ? (<>
        <FF label="Tipo de actividad">
          <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
            {Object.entries(WORKOUT_TIPOS).map(([k,v])=>(
              <button key={k} onClick={()=>set('tipo',k)} style={{padding:'5px 10px',borderRadius:20,border:`2px solid ${form.tipo===k?v.color:'transparent'}`,background:v.bg,color:v.color,cursor:'pointer',fontSize:12,fontWeight:500,minHeight:36}}>
                {v.emoji} {v.label}
              </button>
            ))}
          </div>
        </FF>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Fecha *"><input type="date" value={form.date||T} onChange={e=>set('date',e.target.value)} style={{width:'100%'}}/></FF>
          <FF label="Hora inicio"><input type="time" value={form.started_at||''} onChange={e=>set('started_at',e.target.value)} style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Distancia (km)"><input type="number" step="0.01" value={form.distancia_km||''} onChange={e=>set('distancia_km',e.target.value)} placeholder="5.00" style={{width:'100%'}}/></FF>
          <FF label="Duración (min)"><input type="number" step="1" value={form.duracion_min||''} onChange={e=>set('duracion_min',e.target.value)} placeholder="30" style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Kcal activas"><input type="number" step="1" value={form.kcal_activas||''} onChange={e=>set('kcal_activas',e.target.value)} placeholder="350" style={{width:'100%'}}/></FF>
          <FF label="Ritmo (mm:ss /km)"><input type="text" value={form.ritmo_medio_str||''} onChange={e=>set('ritmo_medio_str',e.target.value)} placeholder="8:57" style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="FC media (lpm)"><input type="number" step="1" value={form.fc_media||''} onChange={e=>set('fc_media',e.target.value)} placeholder="145" style={{width:'100%'}}/></FF>
          <FF label="FC máx (lpm)"><input type="number" step="1" value={form.fc_max||''} onChange={e=>set('fc_max',e.target.value)} placeholder="172" style={{width:'100%'}}/></FF>
        </div>
        <FF label="Pasos"><input type="number" step="1" value={form.pasos||''} onChange={e=>set('pasos',e.target.value)} placeholder="6500" style={{width:'100%'}}/></FF>
        <FF label="Zonas FC (min en cada zona)">
          <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:6}}>
            {['Z1','Z2','Z3','Z4','Z5'].map((z,i)=>(
              <div key={z}>
                <label style={{display:'block',fontSize:11,color:colors.mut,marginBottom:3}}>{z}</label>
                <input type="number" min="0" value={form._zonas?.[`z${i+1}`]||''} onChange={e=>setZona(`z${i+1}`,e.target.value)} placeholder="0" style={{width:'100%',fontSize:12}}/>
              </div>
            ))}
          </div>
        </FF>
        <FF label="Imagen de ruta (opcional)">
          <input type="file" accept="image/*" onChange={e=>set('_imageFile',e.target.files[0]||null)} style={{fontSize:13,color:colors.txt}}/>
          {form.route_image_path&&!form._imageFile&&<p style={{fontSize:11,color:colors.mut,margin:'4px 0 0'}}>Ya hay una imagen guardada. Sube otra para reemplazarla.</p>}
        </FF>
        <FF label="Notas"><textarea value={form.notes||''} onChange={e=>set('notes',e.target.value)} placeholder="Notas del entrenamiento…" style={{width:'100%',minHeight:50}}/></FF>
      </>) : isMetrica ? (<>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Fecha *"><input type="date" value={form.date||T} onChange={e=>set('date',e.target.value)} style={{width:'100%'}}/></FF>
          <FF label="Hora"><input type="time" value={form.measured_at||''} onChange={e=>set('measured_at',e.target.value)} style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Peso (kg) *"><input type="number" step="0.1" min="20" max="400" autoFocus value={form.weight||''} onChange={e=>set('weight',e.target.value)} placeholder="70.5" style={{width:'100%'}}/></FF>
          <FF label="IMC"><input type="number" step="0.1" value={form.bmi||''} onChange={e=>set('bmi',e.target.value)} placeholder="22.5" style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="% Grasa"><input type="number" step="0.1" value={form.body_fat||''} onChange={e=>set('body_fat',e.target.value)} placeholder="20.0" style={{width:'100%'}}/></FF>
          <FF label="% Músculo"><input type="number" step="0.1" value={form.muscle_mass||''} onChange={e=>set('muscle_mass',e.target.value)} placeholder="35.0" style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="% Agua"><input type="number" step="0.1" value={form.water||''} onChange={e=>set('water',e.target.value)} placeholder="55.0" style={{width:'100%'}}/></FF>
          <FF label="% Proteína"><input type="number" step="0.1" value={form.protein||''} onChange={e=>set('protein',e.target.value)} placeholder="18.0" style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Grasa visceral"><input type="number" step="1" min="1" max="30" value={form.visceral_fat||''} onChange={e=>set('visceral_fat',e.target.value)} placeholder="8" style={{width:'100%'}}/></FF>
          <FF label="Masa ósea (kg)"><input type="number" step="0.01" value={form.bone_mass||''} onChange={e=>set('bone_mass',e.target.value)} placeholder="3.2" style={{width:'100%'}}/></FF>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Metab. basal (kcal)"><input type="number" step="1" value={form.basal_metabolism||''} onChange={e=>set('basal_metabolism',e.target.value)} placeholder="1650" style={{width:'100%'}}/></FF>
          <FF label="Edad corporal"><input type="number" step="1" min="10" max="100" value={form.body_age||''} onChange={e=>set('body_age',e.target.value)} placeholder="30" style={{width:'100%'}}/></FF>
        </div>
        <FF label="Puntuación corporal (0-100)"><input type="number" step="1" min="0" max="100" value={form.body_score||''} onChange={e=>set('body_score',e.target.value)} placeholder="75" style={{width:'100%'}}/></FF>
        <FF label="Notas"><textarea value={form.notes||''} onChange={e=>set('notes',e.target.value)} placeholder="Notas opcionales..." style={{width:'100%',minHeight:50}}/></FF>
      </>) : isBodyGoal ? (<>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Peso objetivo (kg)">
            <input type="number" step="0.1" min="30" max="250" autoFocus value={form.target_weight||''} onChange={e=>set('target_weight',e.target.value)} placeholder="70.0" style={{width:'100%'}}/>
          </FF>
          <FF label="% Grasa objetivo">
            <input type="number" step="0.1" min="5" max="50" value={form.target_body_fat||''} onChange={e=>set('target_body_fat',e.target.value)} placeholder="18.0" style={{width:'100%'}}/>
          </FF>
        </div>
        <FF label="Altura (cm)">
          <input type="number" step="1" min="100" max="250" value={form.height_cm||''} onChange={e=>set('height_cm',e.target.value)} placeholder="175" style={{width:'100%'}}/>
        </FF>
        <p style={{fontSize:12,color:colors.mut,margin:0}}>La altura se usa para calcular el IMC automáticamente en el futuro.</p>
      </>) : isBBTorneo ? (<>
        <FF label="Nombre del torneo *">
          <input value={form.name||''} onChange={e=>set('name',e.target.value)} placeholder="Ej: III Copa de los Olvidados" style={{width:'100%'}} onKeyDown={e=>e.key==='Enter'&&submit()}/>
        </FF>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Fecha *"><input type="date" value={form.date||T} onChange={e=>set('date',e.target.value)} style={{width:'100%'}}/></FF>
          <FF label="Lugar"><input value={form.location||''} onChange={e=>set('location',e.target.value)} placeholder="Ej: Barcelona" style={{width:'100%'}}/></FF>
        </div>
        <FF label="Raza">
          <input value={form.race||''} onChange={e=>set('race',e.target.value)} placeholder="Ej: Skaven, Orcos, Humanos…" style={{width:'100%'}}/>
        </FF>
        <div style={{display:'flex',gap:20,marginTop:4,marginBottom:4}}>
          <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer',fontSize:14,color:colors.txt}}>
            <input type="checkbox" checked={!!form.registered} onChange={e=>set('registered',e.target.checked)} style={{width:18,height:18,cursor:'pointer'}}/>
            Apuntado
          </label>
          <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer',fontSize:14,color:colors.txt}}>
            <input type="checkbox" checked={!!form.paid} onChange={e=>set('paid',e.target.checked)} style={{width:18,height:18,cursor:'pointer'}}/>
            Pagado
          </label>
        </div>
        <FF label="Notas"><textarea value={form.notes||''} onChange={e=>set('notes',e.target.value)} placeholder="Notas opcionales..." style={{width:'100%',minHeight:60}}/></FF>
      </>) : isGasto ? (<>
        <FF label="Descripción *">
          <input value={form.description||''} onChange={e=>set('description',e.target.value)} placeholder="Ej: Supermercado Mercadona" style={{width:'100%'}} onKeyDown={e=>e.key==='Enter'&&submit()}/>
        </FF>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Importe (€) *">
            <input type="number" min="0" step="0.01" value={form.amount||''} onChange={e=>set('amount',e.target.value)} placeholder="0.00" style={{width:'100%'}}/>
          </FF>
          <FF label="Fecha">
            <input type="date" value={form.date||T} onChange={e=>set('date',e.target.value)} style={{width:'100%'}}/>
          </FF>
        </div>
        <FF label="Categoría">
          <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
            {Object.entries(GASTO_CATS).map(([k,v])=>(
              <button key={k} onClick={()=>set('category',k)} style={{padding:'5px 11px',borderRadius:20,border:`2px solid ${(form.category||'otros')===k?v.color:'transparent'}`,background:v.bg,color:v.color,cursor:'pointer',fontSize:12,fontWeight:500,minHeight:36}}>
                {v.emoji} {v.label}
              </button>
            ))}
          </div>
        </FF>
        <FF label="Notas"><textarea value={form.notes||''} onChange={e=>set('notes',e.target.value)} placeholder="Notas opcionales..." style={{width:'100%',minHeight:60}}/></FF>
      </>) : (<>
        <FF label="Título *">
          <input value={form.title} onChange={e=>set('title',e.target.value)} placeholder={isEvento?'Ej: Torneo Blood Bowl':'Ej: Cena con Ana'} style={{width:'100%'}} onKeyDown={e=>e.key==='Enter'&&submit()}/>
        </FF>
        {isEvento&&(
          <FF label="Categoría">
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              {Object.entries(CATEGORIAS).map(([k,v])=>(
                <button key={k} onClick={()=>set('categoria',k)} style={{padding:'6px 14px',borderRadius:20,border:`2px solid ${form.categoria===k?v.color:'transparent'}`,background:v.bg,color:v.color,cursor:'pointer',fontSize:13,fontWeight:500,minHeight:36}}>
                  {v.emoji} {v.label}
                </button>
              ))}
            </div>
          </FF>
        )}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <FF label="Fecha"><input type="date" value={form.date} onChange={e=>set('date',e.target.value)} style={{width:'100%'}}/></FF>
          <FF label="Hora"><input type="time" value={form.time} onChange={e=>set('time',e.target.value)} style={{width:'100%'}}/></FF>
        </div>
        <FF label="Lugar"><input value={form.place} onChange={e=>set('place',e.target.value)} placeholder="¿Dónde?" style={{width:'100%'}}/></FF>
        {!isEvento&&<>
          <FF label="Con quién"><input value={form.people||''} onChange={e=>set('people',e.target.value)} placeholder="Ej: Ana, Carlos" style={{width:'100%'}}/></FF>
          <FF label="Estado">
            <select value={form.status||'pendiente'} onChange={e=>set('status',e.target.value)} style={{width:'100%'}}>
              <option value="pendiente">⏳ Pendiente</option>
              <option value="confirmada">✅ Confirmada</option>
              <option value="cancelada">❌ Cancelada</option>
            </select>
          </FF>
        </>}
        <FF label="Notas"><textarea value={form.notes||''} onChange={e=>set('notes',e.target.value)} placeholder="Notas opcionales..." style={{width:'100%',minHeight:70}}/></FF>
      </>)}

      {saveError&&<div style={{background:'#fee2e2',border:'1px solid #fca5a5',borderRadius:8,padding:'8px 12px',marginBottom:12,fontSize:13,color:'#991b1b'}}>⚠️ {saveError}</div>}
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:'1rem'}}>
        <button onClick={close} style={{...btnSec(dark),minHeight:44}} disabled={saving}>Cancelar</button>
        <button onClick={submit} style={{...btnPrimary,opacity:saving?0.7:1,minHeight:44}} disabled={saving}>
          {saving?'...':isEdit?'💾 Guardar':'+ Añadir'}
        </button>
      </div>
    </div>
  )
}
