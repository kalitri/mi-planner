import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { supabase } from '../lib/supabase'
import { useAuth } from '../components/AuthGuard'
import { ThemeCtx, useIsMobile, th } from '../lib/theme'
import { BLOCKS, G } from '../lib/constants'
import { toISO, todayISO, generarRecurrentes, ritmoDec } from '../lib/utils'

// Nav
import SidebarNav from '../components/nav/SidebarNav'
import BottomNav from '../components/nav/BottomNav'
import MobileTabBar from '../components/nav/MobileTabBar'

// Agenda
import HoyTab        from '../components/blocks/agenda/HoyTab'
import CalendarioTab  from '../components/blocks/agenda/CalendarioTab'
import QuedadasTab    from '../components/blocks/agenda/QuedadasTab'
import BloodBowlTab   from '../components/blocks/agenda/BloodBowlTab'
import FutbolTab      from '../components/blocks/agenda/FutbolTab'

// Finanzas
import ResumenTab      from '../components/blocks/finanzas/ResumenTab'
import MovimientosTab  from '../components/blocks/finanzas/MovimientosTab'
import PresupuestosTab from '../components/blocks/finanzas/PresupuestosTab'
import GastosFijosTab  from '../components/blocks/finanzas/GastosFijosTab'

// Upgrade
import MenuTab    from '../components/blocks/upgrade/MenuTab'
import WorkoutTab from '../components/blocks/upgrade/WorkoutTab'
import SaludTab   from '../components/blocks/upgrade/SaludTab'
import HabitosTab from '../components/blocks/upgrade/HabitosTab'

// Objetivos
import ObjetivosTab from '../components/blocks/objetivos/ObjetivosTab'
import LogrosTab    from '../components/blocks/objetivos/LogrosTab'

// Shared & overlays
import { LoadingScreen, ErrorScreen, ToastContainer, ConfirmModal } from '../components/shared'
import FormModal   from '../components/shared/FormModal'
import StatsModal  from '../components/StatsModal'
import SearchView  from '../components/SearchView'

const COMIDAS_DONE_COL = { Desayuno:'desayuno_done', Almuerzo:'almuerzo_done', Merienda:'merienda_done', Cena:'cena_done' }

export default function Home() {
  const router  = useRouter()
  const { user } = useAuth()
  const isMobile = useIsMobile()

  const [activeBlock, setActiveBlock] = useState('agenda')
  const [activeTab,   setActiveTab]   = useState('calendario')
  const [showStats,   setShowStats]   = useState(false)
  const [showSearch,  setShowSearch]  = useState(false)

  const [data, setData]       = useState({ tareas:[], eventos:[], quedadas:[], menu:{}, weekNotes:{}, menuDone:{}, gastos:[], metricas:[], bodyGoal:null, workouts:[], dietPrefs:null, analyses:[], bbTournaments:[], goals:[], achievements:[] })
  const [modal, setModal]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [toasts, setToasts]   = useState([])
  const [confirmDel, setCD]   = useState(null)
  const [dark, setDark]       = useState(false)

  // Init theme
  useEffect(()=>{
    if (typeof window!=='undefined' && localStorage.getItem('mp-theme')==='dark') setDark(true)
    cargarTodo()
  },[])

  // Sync URL → state
  useEffect(()=>{
    if (!router.isReady) return
    const { block, tab } = router.query
    if (block) {
      const blockDef = BLOCKS.find(b => b.id === block)
      if (blockDef) {
        setActiveBlock(block)
        setActiveTab(tab || blockDef.defaultTab)
      }
    }
  },[router.isReady, router.query])

  // Real-time
  useEffect(()=>{
    if (!user?.id) return
    const ch = supabase.channel('mp-live')
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_tasks',         filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_events',        filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_habits',        filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_meals',         filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_gastos',        filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_body_metrics',  filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_workouts',        filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_bb_tournaments',  filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_goals',          filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .on('postgres_changes',{event:'*',schema:'public',table:'dv_achievements',   filter:`user_id=eq.${user.id}`},()=>cargarTodo(true))
      .subscribe()
    return ()=>supabase.removeChannel(ch)
  },[user?.id])

  const navigate = useCallback((block, tab) => {
    const blockDef = BLOCKS.find(b => b.id === block)
    const resolvedTab = tab || blockDef?.defaultTab || ''
    setActiveBlock(block)
    setActiveTab(resolvedTab)
    setShowSearch(false)
    router.push(`/?block=${block}&tab=${resolvedTab}`, undefined, { shallow: true })
  },[router])

  const toast = msg => { const id=Date.now(); setToasts(t=>[...t,{id,msg}]); setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),2500) }
  const toggleDark = () => setDark(d=>{ const n=!d; localStorage.setItem('mp-theme',n?'dark':'light'); return n })

  const cargarTodo = async (silent=false) => {
    try {
      if (!silent) setLoading(true)
      const [t,e,q,m,g,met,bgoal,wo,dp,an,bbt,gl,ac] = await Promise.all([
        supabase.from('dv_tasks').select('*').eq('user_id',user.id).order('created_at'),
        supabase.from('dv_events').select('*').eq('user_id',user.id).order('date'),
        supabase.from('dv_habits').select('*').eq('user_id',user.id).order('created_at'),
        supabase.from('dv_meals').select('*').eq('user_id',user.id),
        supabase.from('dv_gastos').select('*').eq('user_id',user.id).order('date'),
        supabase.from('dv_body_metrics').select('*').eq('user_id',user.id).order('date'),
        supabase.from('dv_body_goals').select('*').eq('user_id',user.id).maybeSingle(),
        supabase.from('dv_workouts').select('*').eq('user_id',user.id).order('date'),
        supabase.from('dv_diet_prefs').select('*').eq('user_id',user.id).maybeSingle(),
        supabase.from('dv_analyses').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),
        supabase.from('dv_bb_tournaments').select('*').eq('user_id',user.id).order('date'),
        supabase.from('dv_goals').select('*').eq('user_id',user.id).order('created_at'),
        supabase.from('dv_achievements').select('*').eq('user_id',user.id).order('date',{ascending:false}),
      ])
      const menuObj={}, weekNotesObj={}, menuDoneObj={}
      m.data?.forEach(r=>{
        menuObj[r.date]={ Desayuno:r.desayuno||'', Almuerzo:r.almuerzo||'', Merienda:r.merienda||'', Cena:r.cena||'' }
        menuDoneObj[r.date]={ Desayuno:!!r.desayuno_done, Almuerzo:!!r.almuerzo_done, Merienda:!!r.merienda_done, Cena:!!r.cena_done }
        if(r.week_notes) weekNotesObj[r.date]=r.week_notes
      })
      setData({ tareas:t.data||[], eventos:[...(e.data||[]).map(ev=>({...ev,categoria:ev.type||'general'})),...generarRecurrentes()], quedadas:q.data||[], menu:menuObj, weekNotes:weekNotesObj, menuDone:menuDoneObj, gastos:g.data||[], metricas:met.data||[], bodyGoal:bgoal.data||null, workouts:wo.data||[], dietPrefs:dp.data||null, analyses:an.data||[], bbTournaments:bbt.data||[], goals:gl.data||[], achievements:ac.data||[] })
    } catch { if(!silent) setError('Error al conectar con la base de datos') }
    finally { if(!silent) setLoading(false) }
  }

  // ── Mutations (unchanged from original) ──────────────────────────────────────
  const addTask = async text => {
    const {data:n}=await supabase.from('dv_tasks').insert({text,done:false,date:todayISO(),user_id:user.id}).select().single()
    if(n){ setData(d=>({...d,tareas:[...d.tareas,n]})); toast('Tarea añadida ✓') }
  }
  const toggleTask = async (id,done) => {
    await supabase.from('dv_tasks').update({done:!done}).eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,tareas:d.tareas.map(t=>t.id===id?{...t,done:!done}:t)}))
  }
  const deleteTask = id => setCD({ message:'¿Eliminar esta tarea?', onConfirm: async()=>{
    await supabase.from('dv_tasks').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,tareas:d.tareas.filter(t=>t.id!==id)})); toast('Tarea eliminada'); setCD(null)
  }})
  const moveTask = async (id,newDate) => {
    await supabase.from('dv_tasks').update({date:newDate}).eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,tareas:d.tareas.map(t=>t.id===id?{...t,date:newDate}:t)})); toast('Tarea movida ✓')
  }

  const saveEvento = async form => {
    const uid=user?.id
    const db={title:form.title,date:form.date,time:form.time||null,place:form.place||null,type:form.categoria||'general',notes:form.notes||null}
    if (form.id) {
      const {data:u,error}=await supabase.from('dv_events').update({...db,user_id:uid}).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,eventos:d.eventos.map(e=>e.id===form.id?{...u,categoria:u.type||'general'}:e)}))
    } else {
      const {data:n,error}=await supabase.from('dv_events').insert({...db,user_id:uid}).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,eventos:[...d.eventos,{...n,categoria:n.type||'general'}]}))
    }
    toast('Evento guardado ✓')
  }
  const deleteEvento = id => setCD({ message:'¿Eliminar este evento?', onConfirm: async()=>{
    await supabase.from('dv_events').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,eventos:d.eventos.filter(e=>e.id!==id)})); toast('Evento eliminado'); setCD(null)
  }})
  const toggleEvento = async (id,completed) => {
    if (typeof id==='string'&&id.startsWith('rec-')) return
    await supabase.from('dv_events').update({completed:!completed}).eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,eventos:d.eventos.map(e=>e.id===id?{...e,completed:!completed}:e)}))
  }

  const saveQuedada = async form => {
    const uid=user?.id
    const db={title:form.title,date:form.date||null,time:form.time||null,place:form.place||null,people:form.people||null,status:form.status||'pendiente',notes:form.notes||null}
    if (form.id) {
      const {data:u,error}=await supabase.from('dv_habits').update({...db,user_id:uid}).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,quedadas:d.quedadas.map(q=>q.id===form.id?{...q,...u}:q)}))
    } else {
      const {data:n,error}=await supabase.from('dv_habits').insert({...db,user_id:uid}).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,quedadas:[...d.quedadas,n]}))
    }
    toast('Quedada guardada ✓')
  }
  const deleteQuedada = id => setCD({ message:'¿Eliminar esta quedada?', onConfirm: async()=>{
    await supabase.from('dv_habits').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,quedadas:d.quedadas.filter(q=>q.id!==id)})); toast('Quedada eliminada'); setCD(null)
  }})
  const cycleStatus = async (id,status) => {
    const ss=['pendiente','confirmada','cancelada']
    const next=ss[(ss.indexOf(status||'pendiente')+1)%ss.length]
    setData(d=>({...d,quedadas:d.quedadas.map(q=>q.id===id?{...q,status:next}:q)}))
    await supabase.from('dv_habits').update({status:next}).eq('id',id).eq('user_id',user.id)
  }

  const saveGasto = async form => {
    const uid=user?.id
    const db={description:form.description,amount:parseFloat(form.amount)||0,category:form.category||'otros',date:form.date,notes:form.notes||null}
    if (form.id) {
      const {data:u,error}=await supabase.from('dv_gastos').update({...db,user_id:uid}).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,gastos:d.gastos.map(g=>g.id===form.id?{...g,...u}:g)}))
    } else {
      const {data:n,error}=await supabase.from('dv_gastos').insert({...db,user_id:uid}).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,gastos:[...d.gastos,n]}))
    }
    toast('Gasto guardado ✓')
  }
  const deleteGasto = id => setCD({ message:'¿Eliminar este gasto?', onConfirm: async()=>{
    await supabase.from('dv_gastos').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,gastos:d.gastos.filter(g=>g.id!==id)})); toast('Gasto eliminado'); setCD(null)
  }})

  const saveMetrica = async form => {
    const uid=user?.id
    const db={date:form.date,weight:parseFloat(form.weight),body_fat:form.body_fat?parseFloat(form.body_fat):null,muscle_mass:form.muscle_mass?parseFloat(form.muscle_mass):null,water:form.water?parseFloat(form.water):null,visceral_fat:form.visceral_fat?parseInt(form.visceral_fat):null,bone_mass:form.bone_mass?parseFloat(form.bone_mass):null,bmi:form.bmi?parseFloat(form.bmi):null,protein:form.protein?parseFloat(form.protein):null,basal_metabolism:form.basal_metabolism?parseInt(form.basal_metabolism):null,body_age:form.body_age?parseInt(form.body_age):null,body_score:form.body_score?parseInt(form.body_score):null,measured_at:form.measured_at||null,notes:form.notes||null,user_id:uid}
    if (form.id) {
      const {data:u,error}=await supabase.from('dv_body_metrics').update(db).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,metricas:d.metricas.map(m=>m.id===form.id?u:m)}))
    } else {
      const {data:n,error}=await supabase.from('dv_body_metrics').insert(db).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,metricas:[...d.metricas,n].sort((a,b)=>a.date.localeCompare(b.date))}))
    }
    toast('Medición guardada ✓')
  }
  const deleteMetrica = id => setCD({ message:'¿Eliminar esta medición?', onConfirm: async()=>{
    await supabase.from('dv_body_metrics').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,metricas:d.metricas.filter(m=>m.id!==id)})); toast('Medición eliminada'); setCD(null)
  }})
  const saveBodyGoal = async form => {
    const uid=user?.id
    const db={target_weight:form.target_weight?parseFloat(form.target_weight):null,target_body_fat:form.target_body_fat?parseFloat(form.target_body_fat):null,height_cm:form.height_cm?parseFloat(form.height_cm):null,user_id:uid,updated_at:new Date().toISOString()}
    const {data:r,error}=await supabase.from('dv_body_goals').upsert(db,{onConflict:'user_id'}).select().single()
    if(error) throw new Error(error.message)
    if(r) setData(d=>({...d,bodyGoal:r}))
    toast('Meta guardada ✓')
  }

  const saveWorkout = async form => {
    const uid=user?.id
    let route_image_path=form.route_image_path||null
    if(form._imageFile){
      try{
        const ext=form._imageFile.name.split('.').pop().toLowerCase()
        const path=`${uid}/${form.date}-${Date.now()}.${ext}`
        const {error:upErr}=await supabase.storage.from('workout-routes').upload(path,form._imageFile)
        if(upErr) throw upErr
        route_image_path=path
      } catch(e){ toast('⚠️ Imagen no subida — crea el bucket workout-routes en Supabase') }
    }
    const db={user_id:uid,date:form.date,started_at:form.started_at||null,tipo:form.tipo||'otro',
      distancia_km:form.distancia_km?parseFloat(form.distancia_km):null,
      duracion_min:form.duracion_min?parseInt(form.duracion_min):null,
      kcal_activas:form.kcal_activas?parseInt(form.kcal_activas):null,
      ritmo_medio:form.ritmo_medio_str?ritmoDec(form.ritmo_medio_str):null,
      fc_media:form.fc_media?parseInt(form.fc_media):null,
      fc_max:form.fc_max?parseInt(form.fc_max):null,
      pasos:form.pasos?parseInt(form.pasos):null,
      zonas_fc:form._zonas&&Object.values(form._zonas).some(Boolean)?{z1:parseInt(form._zonas.z1)||0,z2:parseInt(form._zonas.z2)||0,z3:parseInt(form._zonas.z3)||0,z4:parseInt(form._zonas.z4)||0,z5:parseInt(form._zonas.z5)||0}:null,
      route_image_path,notes:form.notes||null}
    if(form.id){
      const {data:u,error}=await supabase.from('dv_workouts').update(db).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,workouts:d.workouts.map(w=>w.id===form.id?u:w)}))
    } else {
      const {data:n,error}=await supabase.from('dv_workouts').insert(db).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,workouts:[...d.workouts,n].sort((a,b)=>a.date.localeCompare(b.date))}))
    }
    toast('Entrenamiento guardado ✓')
  }
  const deleteWorkout = id => setCD({ message:'¿Eliminar este entrenamiento?', onConfirm: async()=>{
    await supabase.from('dv_workouts').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,workouts:d.workouts.filter(w=>w.id!==id)})); toast('Entrenamiento eliminado'); setCD(null)
  }})

  const saveBBTournament = async form => {
    const uid=user?.id
    const db={name:form.name,date:form.date,location:form.location||null,race:form.race||null,registered:!!form.registered,paid:!!form.paid,notes:form.notes||null,user_id:uid}
    if(form.id){
      const {data:u,error}=await supabase.from('dv_bb_tournaments').update(db).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,bbTournaments:d.bbTournaments.map(t=>t.id===form.id?u:t)}))
    } else {
      const {data:n,error}=await supabase.from('dv_bb_tournaments').insert(db).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,bbTournaments:[...d.bbTournaments,n].sort((a,b)=>a.date.localeCompare(b.date))}))
    }
    toast('Torneo guardado ✓')
  }
  const toggleBBField = async (id,field,currentValue) => {
    const newValue=!currentValue
    setData(d=>({...d,bbTournaments:d.bbTournaments.map(t=>t.id===id?{...t,[field]:newValue}:t)}))
    await supabase.from('dv_bb_tournaments').update({[field]:newValue}).eq('id',id).eq('user_id',user.id)
  }
  const deleteBBTournament = id => setCD({ message:'¿Eliminar este torneo?', onConfirm: async()=>{
    await supabase.from('dv_bb_tournaments').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,bbTournaments:d.bbTournaments.filter(t=>t.id!==id)})); toast('Torneo eliminado'); setCD(null)
  }})

  const setMeal = async (date,comida,valor,silent=false) => {
    const COMIDAS_COL = { Desayuno:'desayuno',Almuerzo:'almuerzo',Merienda:'merienda',Cena:'cena' }
    setData(d=>({...d,menu:{...d.menu,[date]:{...(d.menu[date]||{}),[comida]:valor}}}))
    await supabase.from('dv_meals').upsert({date,user_id:user.id,[COMIDAS_COL[comida]]:valor||null},{onConflict:'date,user_id'})
    if (!silent&&valor) toast('Menú actualizado ✓')
  }
  const setWeekNotes = async (mondayDate, notes) => {
    setData(d=>({...d,weekNotes:{...d.weekNotes,[mondayDate]:notes}}))
    await supabase.from('dv_meals').upsert({date:mondayDate,user_id:user.id,week_notes:notes||null},{onConflict:'date,user_id'})
  }
  const toggleMealDone = async (date, comida) => {
    const current = data.menuDone?.[date]?.[comida] || false
    setData(d=>({...d,menuDone:{...d.menuDone,[date]:{...(d.menuDone?.[date]||{}),[comida]:!current}}}))
    await supabase.from('dv_meals').upsert({date,user_id:user.id,[COMIDAS_DONE_COL[comida]]:!current},{onConflict:'date,user_id'})
  }
  const saveDietPrefs = async prefs => {
    const uid=user?.id
    const db={user_id:uid,excluidos:prefs.excluidos||null,tipo_dieta:prefs.tipo_dieta||null,n_comidas:prefs.n_comidas?parseInt(prefs.n_comidas):4,notas:prefs.notas||null,updated_at:new Date().toISOString()}
    const {data:r,error}=await supabase.from('dv_diet_prefs').upsert(db,{onConflict:'user_id'}).select().single()
    if(error) throw new Error(error.message)
    if(r) setData(d=>({...d,dietPrefs:r}))
    toast('Preferencias guardadas ✓')
  }
  const saveAnalysis = async (resumen, snapshot) => {
    const {data:n,error}=await supabase.from('dv_analyses').insert({user_id:user.id,resumen,data_snapshot:snapshot||null}).select().single()
    if(error) throw new Error(error.message)
    if(n) setData(d=>({...d,analyses:[n,...d.analyses]}))
  }
  const deleteAnalysis = id => setCD({ message:'¿Eliminar este análisis?', onConfirm: async()=>{
    await supabase.from('dv_analyses').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,analyses:d.analyses.filter(a=>a.id!==id)})); toast('Análisis eliminado'); setCD(null)
  }})
  const saveGoal = async form => {
    const uid=user?.id
    const db={
      title:form.title, type:form.type||'normal', goal:parseFloat(form.goal)||0,
      unit:form.unit||null, category:form.category||'otro', year:parseInt(form.year)||new Date().getFullYear(),
      due_date:form.due_date||null, current:parseFloat(form.current)||0,
      wins:parseInt(form.wins)||0, draws:parseInt(form.draws)||0, losses:parseInt(form.losses)||0,
      status:form.status||'en_progreso'
    }
    if(form.id){
      const {data:u,error}=await supabase.from('dv_goals').update({...db,user_id:uid}).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,goals:d.goals.map(g=>g.id===form.id?u:g)}))
    } else {
      const {data:n,error}=await supabase.from('dv_goals').insert({...db,user_id:uid}).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,goals:[...d.goals,n]}))
    }
    toast('Objetivo guardado ✓')
  }
  const deleteGoal = async id => {
    await supabase.from('dv_goals').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,goals:d.goals.filter(g=>g.id!==id)}))
    toast('Objetivo eliminado')
  }
  const markGoalDone = async goal => {
    const uid=user?.id
    await supabase.from('dv_goals').update({status:'conseguido'}).eq('id',goal.id).eq('user_id',uid)
    setData(d=>({...d,goals:d.goals.map(g=>g.id===goal.id?{...g,status:'conseguido'}:g)}))
    toast('¡Objetivo conseguido! 🏆')
  }
  const saveAchievement = async form => {
    const uid=user?.id
    if(!form.id && form.goal_id){
      const already=data.achievements.find(a=>a.goal_id===form.goal_id)
      if(already){ toast('Ya existe un logro para este objetivo'); return }
    }
    const db={title:form.title,date:form.date,category:form.category||'otro',note:form.note||null,goal_id:form.goal_id||null}
    if(form.id){
      const {data:u,error}=await supabase.from('dv_achievements').update({...db,user_id:uid}).eq('id',form.id).eq('user_id',uid).select().single()
      if(error) throw new Error(error.message)
      if(u) setData(d=>({...d,achievements:d.achievements.map(a=>a.id===form.id?u:a)}))
    } else {
      const {data:n,error}=await supabase.from('dv_achievements').insert({...db,user_id:uid}).select().single()
      if(error) throw new Error(error.message)
      if(n) setData(d=>({...d,achievements:[n,...d.achievements]}))
    }
    toast('Logro guardado ✓')
  }
  const deleteAchievement = async id => {
    await supabase.from('dv_achievements').delete().eq('id',id).eq('user_id',user.id)
    setData(d=>({...d,achievements:d.achievements.filter(a=>a.id!==id)}))
    toast('Logro eliminado')
  }

  const handleLogout = async ()=>{ await supabase.auth.signOut() }

  if(loading) return <LoadingScreen/>
  if(error)   return <ErrorScreen mensaje={error} onRetry={()=>cargarTodo()}/>

  const T = todayISO()
  const colors = th(dark)
  const SIDEBAR_W = 220

  const renderContent = () => {
    if (showSearch) {
      return <SearchView data={data} setModal={setModal} />
    }
    const common = { data, T, setModal, isMobile }
    if (activeBlock === 'agenda') {
      if (activeTab === 'hoy')        return <HoyTab       {...common} addTask={addTask} toggleTask={toggleTask} deleteTask={deleteTask} moveTask={moveTask} deleteEvento={deleteEvento} deleteQuedada={deleteQuedada}/>
      if (activeTab === 'calendario') return <CalendarioTab {...common} toggleEvento={toggleEvento} deleteEvento={deleteEvento} deleteQuedada={deleteQuedada} deleteBBTournament={deleteBBTournament}/>
      if (activeTab === 'quedadas')   return <QuedadasTab  {...common} deleteQuedada={deleteQuedada} cycleStatus={cycleStatus}/>
      if (activeTab === 'bloodbowl')  return <BloodBowlTab {...common} bbTournaments={data.bbTournaments||[]} toggleBBField={toggleBBField} deleteBBTournament={deleteBBTournament}/>
      if (activeTab === 'futbol')     return <FutbolTab    {...common} deleteEvento={deleteEvento}/>
    }
    if (activeBlock === 'finanzas') {
      if (activeTab === 'resumen')      return <ResumenTab      data={data}/>
      if (activeTab === 'movimientos')  return <MovimientosTab  {...common} deleteGasto={deleteGasto}/>
      if (activeTab === 'presupuestos') return <PresupuestosTab/>
      if (activeTab === 'gastos-fijos') return <GastosFijosTab/>
    }
    if (activeBlock === 'upgrade') {
      if (activeTab === 'menu')    return <MenuTab    {...common} setMeal={setMeal} setWeekNotes={setWeekNotes} toggleMealDone={toggleMealDone} saveDietPrefs={saveDietPrefs} toast={toast}/>
      if (activeTab === 'workout') return <WorkoutTab {...common} deleteWorkout={deleteWorkout} toast={toast}/>
      if (activeTab === 'salud')   return <SaludTab   {...common} deleteMetrica={deleteMetrica} saveAnalysis={saveAnalysis} deleteAnalysis={deleteAnalysis} user={user} toast={toast}/>
      if (activeTab === 'habitos') return <HabitosTab/>
    }
    if (activeBlock === 'objetivos') {
      if (activeTab === 'objetivos') return <ObjetivosTab goals={data.goals} achievements={data.achievements} onSave={saveGoal} onDelete={deleteGoal} onMarkDone={markGoalDone} onSaveAchievement={saveAchievement} isMobile={isMobile}/>
      if (activeTab === 'logros')    return <LogrosTab achievements={data.achievements} goals={data.goals} onSave={saveAchievement} onDelete={deleteAchievement} isMobile={isMobile}/>
    }
    return null
  }

  return (
    <ThemeCtx.Provider value={dark}>
      <Head>
        <title>Mi Planner 🌿</title>
        <meta name="viewport" content="width=device-width,initial-scale=1"/>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      </Head>

      <div className={dark?'dark':''} style={{ display:'flex', minHeight:'100vh', background:colors.bg, fontFamily:"'Inter',sans-serif" }}>

        {/* Desktop sidebar */}
        {!isMobile && (
          <SidebarNav
            activeBlock={activeBlock}
            activeTab={activeTab}
            navigate={navigate}
            dark={dark}
            toggleDark={toggleDark}
            user={user}
            onShowStats={()=>setShowStats(true)}
            onLogout={handleLogout}
          />
        )}

        {/* Main area */}
        <main style={{
          flex: 1,
          marginLeft: isMobile ? 0 : SIDEBAR_W,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }}>
          {/* Mobile top bar */}
          {isMobile && (
            <div style={{ position: 'sticky', top: 0, zIndex: 50 }}>
              <MobileTabBar
                activeBlock={activeBlock}
                activeTab={activeTab}
                navigate={navigate}
                dark={dark}
                toggleDark={toggleDark}
                user={user}
                onShowStats={()=>setShowStats(true)}
                onShowSearch={()=>setShowSearch(v=>!v)}
                onLogout={handleLogout}
              />
            </div>
          )}

          {/* Content */}
          <div style={{
            flex: 1,
            padding: isMobile ? '1rem' : '2rem',
            background: colors.bg,
            overflowY: 'auto',
            paddingBottom: isMobile ? '84px' : '2rem',
          }}>
            {renderContent()}
          </div>
        </main>

        {/* Mobile bottom nav */}
        {isMobile && (
          <BottomNav activeBlock={activeBlock} navigate={navigate}/>
        )}

        {/* Modal */}
        {modal && (
          <div onClick={e=>e.target===e.currentTarget&&setModal(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:isMobile?'flex-end':'center',justifyContent:'center',zIndex:1000}}>
            <FormModal modal={modal} close={()=>setModal(null)} saveEvento={saveEvento} saveQuedada={saveQuedada} saveGasto={saveGasto} saveMetrica={saveMetrica} saveBodyGoal={saveBodyGoal} saveWorkout={saveWorkout} saveBBTournament={saveBBTournament} isMobile={isMobile}/>
          </div>
        )}

        {/* Stats modal */}
        {showStats && <StatsModal data={data} T={T} onClose={()=>setShowStats(false)}/>}

        {/* Confirm */}
        {confirmDel && <ConfirmModal message={confirmDel.message} onConfirm={confirmDel.onConfirm} onCancel={()=>setCD(null)}/>}

        {/* Toasts */}
        <ToastContainer toasts={toasts}/>
      </div>
    </ThemeCtx.Provider>
  )
}
