export const G = { 50:'#EAF3DE',100:'#C0DD97',200:'#97C459',400:'#639922',600:'#3B6D11',800:'#27500A',900:'#173404' }

export const GOAL_CATEGORIES = {
  fisico:    { label:'Físico',      emoji:'💪', color:'#dc2626', bg:'#fee2e2' },
  dinero:    { label:'Dinero',      emoji:'💰', color:'#d97706', bg:'#fef3c7' },
  futbol:    { label:'Fútbol',      emoji:'⚽', color:'#9333ea', bg:'#faf5ff' },
  bloodbowl: { label:'Blood Bowl',  emoji:'🏈', color:'#f97316', bg:'#fff7ed' },
  lectura:   { label:'Lectura',     emoji:'📚', color:'#1d4ed8', bg:'#dbeafe' },
  otro:      { label:'Otro',        emoji:'🎯', color:'#6b7280', bg:'#f3f4f6' },
}

export const COMIDAS = ['Desayuno','Almuerzo','Merienda','Cena']
export const COMIDAS_COL = { Desayuno:'desayuno',Almuerzo:'almuerzo',Merienda:'merienda',Cena:'cena' }
export const COMIDAS_DONE_COL = { Desayuno:'desayuno_done', Almuerzo:'almuerzo_done', Merienda:'merienda_done', Cena:'cena_done' }
export const DIAS_L = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']
export const DIAS_C = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']
export const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

export const CATEGORIAS = {
  general:   { label:'General',    emoji:'📌', color:'#639922', bg:'#EAF3DE' },
  bloodbowl: { label:'Blood Bowl', emoji:'🏈', color:'#f97316', bg:'#fff7ed' },
  futbol:    { label:'Fútbol',     emoji:'⚽', color:'#9333ea', bg:'#faf5ff' },
  quedada:   { label:'Quedada',    emoji:'👥', color:'#7c3aed', bg:'#ede9fe' },
  workout:   { label:'Workout',    emoji:'💪', color:'#7c2d12', bg:'#ffedd5' },
}

export const GASTO_CATS = {
  alimentacion: { label:'Alimentación', emoji:'🛒', color:'#059669', bg:'#d1fae5' },
  ocio:         { label:'Ocio',         emoji:'🎮', color:'#7c3aed', bg:'#ede9fe' },
  transporte:   { label:'Transporte',   emoji:'🚗', color:'#1d4ed8', bg:'#dbeafe' },
  ropa:         { label:'Ropa',         emoji:'👕', color:'#be185d', bg:'#fce7f3' },
  salud:        { label:'Salud',        emoji:'💊', color:'#dc2626', bg:'#fee2e2' },
  hogar:        { label:'Hogar',        emoji:'🏠', color:'#92400e', bg:'#fef3c7' },
  otros:        { label:'Otros',        emoji:'📦', color:'#6b7280', bg:'#f3f4f6' },
}

export const WORKOUT_TIPOS = {
  correr:   { label:'Correr',   emoji:'🏃', color:'#dc2626', bg:'#fee2e2' },
  caminar:  { label:'Caminar',  emoji:'🚶', color:'#7c3aed', bg:'#ede9fe' },
  bici:     { label:'Bici',     emoji:'🚴', color:'#1d4ed8', bg:'#dbeafe' },
  gimnasio: { label:'Gimnasio', emoji:'🏋️', color:'#d97706', bg:'#fef3c7' },
  natacion: { label:'Natación', emoji:'🏊', color:'#0891b2', bg:'#cffafe' },
  otro:     { label:'Otro',     emoji:'⚡', color:'#6b7280', bg:'#f3f4f6' },
}

export const EVENTOS_RECURRENTES = [
  { prefix:'rec-futbol-jue', title:'Futbol Rulo',  dow:4, time:'20:00', categoria:'futbol' },
  { prefix:'rec-futbol-lun', title:'Oficinastas',  dow:1, time:'20:30', categoria:'futbol' },
]

export const CAL_DOT_COLORS = {
  bloodbowl: '#f97316',
  futbol:    '#9333ea',
  quedada:   '#3b82f6',
  evento:    '#639922',
}

export const BLOCKS = [
  {
    id: 'agenda',
    label: 'Agenda',
    defaultTab: 'calendario',
    tabs: [
      { id: 'hoy',        label: 'Hoy' },
      { id: 'calendario', label: 'Calendario' },
      { id: 'quedadas',   label: 'Quedadas' },
      { id: 'bloodbowl',  label: 'Blood Bowl' },
      { id: 'futbol',     label: 'Fútbol' },
    ]
  },
  {
    id: 'finanzas',
    label: 'Finanzas',
    defaultTab: 'resumen',
    tabs: [
      { id: 'resumen',       label: 'Resumen' },
      { id: 'movimientos',   label: 'Movimientos' },
      { id: 'presupuestos',  label: 'Presupuestos' },
      { id: 'gastos-fijos',  label: 'Gastos fijos' },
    ]
  },
  {
    id: 'upgrade',
    label: 'Upgrade',
    defaultTab: 'menu',
    tabs: [
      { id: 'menu',    label: 'Menú' },
      { id: 'workout', label: 'Workout' },
      { id: 'salud',   label: 'Salud' },
      { id: 'habitos', label: 'Hábitos y mente' },
    ]
  },
  {
    id: 'objetivos',
    label: 'Objetivos y logros',
    defaultTab: 'objetivos',
    tabs: [
      { id: 'objetivos', label: 'Objetivos' },
      { id: 'logros',    label: 'Logros' },
    ]
  },
]
