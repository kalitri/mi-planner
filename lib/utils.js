import { MESES, EVENTOS_RECURRENTES } from './constants'

export const toISO = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
export const todayISO = () => toISO(new Date())
export const fmtShort = d => { if(!d)return''; const dt=new Date(d+'T12:00:00'); return `${dt.getDate()} ${MESES[dt.getMonth()]}` }
export const fmtFull  = d => { if(!d)return''; const dt=new Date(d+'T12:00:00'); return `${dt.getDate()} de ${MESES[dt.getMonth()]} de ${dt.getFullYear()}` }
export const ritmoDec = s => { if(!s)return null; const [m,sc]=String(s).split(':').map(Number); return isNaN(m)?null:m+(isNaN(sc)?0:sc/60) }
export const ritmoStr = v => { if(v==null||isNaN(v))return''; const m=Math.floor(v); const s=Math.round((v-m)*60); return `${m}:${String(s).padStart(2,'0')}` }
export const fmtDuracion = m => { if(!m)return''; const h=Math.floor(m/60); const min=m%60; return h>0?`${h}h ${min}m`:`${min}m` }
export const fileToBase64 = f => new Promise((res,rej)=>{ const r=new FileReader(); r.onload=e=>res(e.target.result.split(',')[1]); r.onerror=rej; r.readAsDataURL(f) })

export function generarRecurrentes() {
  const desde = new Date(); desde.setMonth(desde.getMonth()-3)
  const hasta = new Date(); hasta.setMonth(hasta.getMonth()+9)
  const hastaISO = toISO(hasta)
  const events = []
  for (const r of EVENTOS_RECURRENTES) {
    const cur = new Date(desde)
    while (toISO(cur) <= hastaISO) {
      if (cur.getDay() === r.dow) {
        const d = toISO(cur)
        events.push({ id:`${r.prefix}-${d}`, title:r.title, date:d, time:r.time, categoria:r.categoria, type:r.categoria, recurrente:true })
      }
      cur.setDate(cur.getDate()+1)
    }
  }
  return events
}

export function getWeekDates(off=0) {
  const now=new Date(); const dow=now.getDay(); const diff=dow===0?-6:1-dow
  const mon=new Date(now); mon.setDate(now.getDate()+diff+off*7)
  return Array.from({length:7},(_,i)=>{ const d=new Date(mon); d.setDate(mon.getDate()+i); return toISO(d) })
}
