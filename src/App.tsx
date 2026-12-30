import {useEffect, useState} from 'react'
import Sky from './Sky'
import {letter} from './letter/letterContent'
type Stage = 'landing' | 'opening' | 'letter'
export default function App() {
  const [stage, setStage] = useState<Stage>('landing')
  const [calm, setCalm] = useState(false)
  useEffect(() => { document.documentElement.classList.toggle('calm', calm) }, [calm])
  useEffect(() => {
    if (stage !== 'letter') return
    const scroll = () => document.documentElement.style.setProperty('--p', String(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)))
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { dispatchEvent(new Event('celebrate')); seen.disconnect() } })
    seen.observe(document.querySelector('.end')!)
    addEventListener('scroll', scroll, {passive: true}); scroll()
    return () => { seen.disconnect(); removeEventListener('scroll', scroll) }
  }, [stage])
  useEffect(() => {
    const back = () => setStage('landing')
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])
  useEffect(() => {
    scrollTo(0, 0)
    if (stage !== 'opening') return
    const t = setTimeout(() => setStage('letter'), calm ? 50 : 3000)
    return () => clearTimeout(t)
  }, [stage, calm])
  const open = () => { history.pushState({letter: 1}, ''); setStage('opening'); dispatchEvent(new Event('celebrate')) }
  const close = () => history.back()
  return <>
    <Sky calm={calm}/>
    {stage !== 'opening' && <button className="motion" onClick={() => setCalm(!calm)}>{calm ? 'Play motion' : 'Pause motion'}</button>}
    {stage === 'landing' && <main className="landing">
      <div className="moon" aria-hidden="true"/>
      {[8, 22, 80, 91, 66].map((x, i) => <span key={x} className="lantern" aria-hidden="true" style={{left: `${x}%`, animationDuration: `${13 + i * 3}s`, animationDelay: `${i * 1.7}s`}}/>)}
      <svg className="hills" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#1b1442" d="M0 62Q70 20 150 58T290 44T400 50V100H0Z"/><path fill="#090a22" d="M0 84Q90 52 190 80T400 70V100H0Z"/></svg>
      <div id="year" aria-hidden="true"/>
      <h1>{'Happiest New Year Meghna!'.split(' ').map((word, i) =>
        <span key={i} style={{animationDelay: `${.2 + i * .18}s`}}>{word}{' '}</span>)}</h1>
      <p>Ek baat bolun ? sorry bolun nhi likhun ? </p>
      <div className="choice-buttons">
  <button className="open" onClick={open}>
    Aaho😋
  </button>

  <button
    className="nope"
    onClick={() => alert('Haan boll👹👹')}
  >
    nope
  </button>
</div>
    </main>}
    {stage === 'opening' && <div className="opening" role="status" aria-label="Opening your letter">
      <div className="env"><b className="paper"/><b className="front"/><b className="flap"/><b className="seal">M</b>
        {Array.from({length: 14}, (_, i) => <em key={i} style={{'--a': `${i * 26}deg`} as React.CSSProperties}/>)}
      </div><div className="bloom"/>
    </div>}
    {stage === 'letter' && <main className="reading">
      <button className="back" onClick={close}>Back</button>
      <div className="bar" aria-hidden="true"/>
      <div className="medal" aria-hidden="true">M</div>
      <article aria-label="Letter from Kanishk">{letter}</article>
      <div className="end" aria-hidden="true">✦ 2027 ✦</div>
      <button className="back" onClick={close}>Close the letter</button>
    </main>}
  </>
}
