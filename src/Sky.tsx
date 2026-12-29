import {useEffect, useRef} from 'react'
type P = {x:number;y:number;vx:number;vy:number;life:number;c:string}
const C = ['#ffb8d4','#cbb5ff','#ffe2a8','#ffffff'], R = Math.random
export default function Sky({calm}: {calm:boolean}) {
  const ref = useRef<HTMLCanvasElement>(null), still = useRef(calm)
  still.current = calm
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!
    const stars = Array.from({length:150},(_,i)=>({x:R(),y:R(),r:i<18?1.8:.4+R()*.8,p:R()*7,v:i<18?.000006:0}))
    const o = document.createElement('canvas'); o.width=240; o.height=80
    const og = o.getContext('2d')!
    og.font='bold 80px Georgia,serif'; og.textAlign='center'; og.textBaseline='middle'; og.fillText('2027',120,42)
    const d = og.getImageData(0,0,240,80).data
    const year: {x:number;y:number;sx:number;sy:number;p:number}[] = []
    for (let y=0;y<80;y+=4) for (let x=0;x<240;x+=4) if (d[(y*240+x)*4+3]>128) year.push({x:x-120,y:y-40,sx:R(),sy:R(),p:R()*7})
    let parts:P[] = [], w=0, h=0, id=0, next=3000, pending=0, last=0
    const born = performance.now()
    const dot = (x:number,y:number,r:number,color:string,a:number) => {
      g.globalAlpha=Math.max(0,a); g.fillStyle=color; g.beginPath(); g.arc(x,y,r,0,7); g.fill() }
    const burst = (x:number,y:number,n=44,s=2.6) => {
      const col = C[R()*C.length|0]
      for (let i=0;i<n;i++) { const a=i/n*6.283, v=s*(.4+R()*.7); parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,c:col}) }
    }
    const celebrate = () => { pending=6; next=0 }
    const tap = (e:PointerEvent) => { if (!still.current) burst(e.clientX,e.clientY,18,1.7) }
    const size = () => { const r=Math.min(devicePixelRatio||1,2); w=c.clientWidth; h=c.clientHeight; c.width=w*r; c.height=h*r; g.setTransform(r,0,0,r,0,0) }
    const draw = (t:number) => {
      const k = Math.min((t-last)/16.7,3); last=t
      const tt = still.current ? 0 : t, box = document.getElementById('year')?.getBoundingClientRect()
      g.clearRect(0,0,w,h)
      for (const s of stars) dot(s.x*w,(((s.y-tt*s.v)%1+1)%1)*h,s.r,s.v?'#ffb8d4':'#e6ddff',.55+.4*Math.sin(tt/700+s.p))
      if (box) {
        const q = still.current?1:Math.min(1,Math.max(0,(t-born)/2800)), e=1-(1-q)**3, z=box.height/66
        for (const p of year) {
          const x=p.sx*w+(box.left+box.width/2+p.x*z-p.sx*w)*e, y=p.sy*h+(box.top+box.height/2+p.y*z-p.sy*h)*e
          dot(x,y,1.4,'#ffe2a8',.65+.35*Math.sin(tt/350+p.p))
        }
      }
      if (!still.current && (pending>0 || box) && t>next) {
        burst(w*(.12+R()*.76),h*(.08+R()*(pending>0?.7:.25)))
        next = t+(pending>0?280:2600); pending--
      }
      parts = parts.filter(p=>p.life>0)
      for (const p of parts) { p.x+=p.vx*k; p.y+=p.vy*k; p.vy+=.022*k; p.vx*=.985**k; p.life-=.013*k; dot(p.x,p.y,1.7,p.c,p.life) }
      id = requestAnimationFrame(draw)
    }
    size(); id=requestAnimationFrame(draw)
    addEventListener('resize',size); addEventListener('celebrate',celebrate); addEventListener('pointerdown',tap)
    return () => { cancelAnimationFrame(id); removeEventListener('resize',size); removeEventListener('celebrate',celebrate); removeEventListener('pointerdown',tap) }
  }, [])
  return <div className="sky" aria-hidden="true"><canvas ref={ref}/><i/></div>
}
