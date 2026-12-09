import { createContext, useContext, useState, useEffect } from 'react'
import { G } from './constants'

export const ThemeCtx = createContext(false)
export const useDark = () => useContext(ThemeCtx)

export const th = dark => dark
  ? { bg:'#0f1a0f', card:'#1c2a1c', border:'#2d4030', txt:'#d4ecc4', sub:'#7db85a', mut:'#5a8050', sidebar:'#162010', inp:'#1a2a1a', inpB:'#3a5040' }
  : { bg:'#f0f7ea', card:'white',   border:'#C0DD97', txt:'#27500A', sub:'#639922', mut:'#97C459', sidebar:'#3B6D11', inp:'white',   inpB:'#97C459'  }

export const cardStyle = dark => ({ background:th(dark).card, border:`1px solid ${th(dark).border}`, borderRadius:12, padding:'1rem 1.25rem' })
export const btnSec = dark => ({ background:'transparent', color:th(dark).sub, border:`1px solid ${th(dark).border}`, borderRadius:8, padding:'8px 16px', cursor:'pointer', fontSize:14, fontFamily:'inherit' })
export const btnPrimary = { background:G[600], color:'white', border:'none', borderRadius:8, padding:'8px 16px', cursor:'pointer', fontSize:14, fontWeight:500, display:'inline-flex', alignItems:'center', gap:6 }

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false)
  useEffect(()=>{
    const check=()=>setIsMobile(window.innerWidth<768)
    check(); window.addEventListener('resize',check)
    return ()=>window.removeEventListener('resize',check)
  },[])
  return isMobile
}
