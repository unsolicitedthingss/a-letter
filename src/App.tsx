import {useEffect, useState} from 'react'
import Sky from './Sky'
import {letter} from './letter/letterContent'
type Stage = 'landing' | 'opening' | 'letter'
export default function App() {
  const [stage, setStage] = useState<Stage>('landing')
  useEffect(() => {
    const back = () => setStage('landing')
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])
  useEffect(() => {
    scrollTo(0, 0)
    if (stage !== 'opening') return
    const quick = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(() => setStage('letter'), quick ? 50 : 3000)
    return () => clearTimeout(t)
  }, [stage])
  const open = () => { history.pushState({letter: 1}, ''); setStage('opening') }
  const close = () => history.back()
  return <>
    <Sky/>
    {stage === 'landing' && <main className="landing">
      <div className="moon" aria-hidden="true"/>
      <h1>{'Happiest New Year Meghna!'.split(' ').map((word, i) =>
        <span key={i} style={{animationDelay: `${.2 + i * .18}s`}}>{word}{' '}</span>)}</h1>
      <p>You've a letter from Kanishk</p>
      <button className="open" onClick={open}>Open My Letter</button>
    </main>}
    {stage === 'opening' && <div className="opening" role="status" aria-label="Opening your letter">
      <div className="env"><b className="paper"/><b className="front"/><b className="flap"/><b className="seal">M</b>
        {Array.from({length: 14}, (_, i) => <em key={i} style={{'--a': `${i * 26}deg`} as React.CSSProperties}/>)}
      </div><div className="bloom"/>
    </div>}
    {stage === 'letter' && <main className="reading">
      <button className="back" onClick={close}>Back</button>
      <article aria-label="Letter from Kanishk">{letter}</article>
      <div className="end" aria-hidden="true">✦</div>
      <button className="back" onClick={close}>Close the letter</button>
    </main>}
  </>
}
