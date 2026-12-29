import {useEffect, useRef} from 'react'
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const stars = Array.from({length: 130}, (_, i) => ({x: Math.random(), y: Math.random(),
      r: i < 16 ? 1.8 : .4 + Math.random() * .8, p: Math.random() * 7, v: i < 16 ? .000006 : 0}))
    let w = 0, h = 0, id = 0
    const draw = (t: number) => {
      g.clearRect(0, 0, w, h)
      for (const s of stars) {
        g.globalAlpha = .55 + .4 * Math.sin(t / 900 + s.p)
        g.fillStyle = s.v ? '#ffb8d4' : '#e6ddff'
        g.beginPath(); g.arc(s.x * w, (((s.y - t * s.v) % 1 + 1) % 1) * h, s.r, 0, 7); g.fill()
      }
      if (!still) id = requestAnimationFrame(draw)
    }
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d
      g.setTransform(d, 0, 0, d, 0, 0); cancelAnimationFrame(id); draw(performance.now())
    }
    size(); addEventListener('resize', size)
    return () => { cancelAnimationFrame(id); removeEventListener('resize', size) }
  }, [])
  return <div className="sky" aria-hidden="true"><canvas ref={ref}/><i/></div>
}
