
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import Sky from './Sky'
import { letter } from './letter/letterContent'

type Stage = 'landing' | 'opening' | 'letter'

const LANTERN_POSITIONS = [8, 22, 80, 91, 66]

export default function App() {
  const [stage, setStage] = useState<Stage>('landing')
  const [calm, setCalm] = useState(false)
  const [showNope, setShowNope] = useState(false)

  const popupCloseRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  // --------------------------------------------------
  // MOTION PREFERENCE
  // --------------------------------------------------

  useEffect(() => {
    document.documentElement.classList.toggle('calm', calm)

    return () => {
      document.documentElement.classList.remove('calm')
    }
  }, [calm])

  // --------------------------------------------------
  // LETTER READING PROGRESS + END CELEBRATION
  // --------------------------------------------------

  useEffect(() => {
    if (stage !== 'letter') return

    const updateProgress = () => {
      const documentHeight =
        document.documentElement.scrollHeight - window.innerHeight

      const progress =
        documentHeight > 0 ? window.scrollY / documentHeight : 0

      document.documentElement.style.setProperty(
        '--p',
        String(Math.min(1, Math.max(0, progress)))
      )
    }

    const endElement = document.querySelector('.end')

    let observer: IntersectionObserver | undefined

    if (endElement) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
          window.dispatchEvent(new Event('celebrate'))
          observer?.disconnect()
        }
      })

      observer.observe(endElement)
    }

    window.addEventListener('scroll', updateProgress, {
      passive: true,
    })

    updateProgress()

    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', updateProgress)
      document.documentElement.style.setProperty('--p', '0')
    }
  }, [stage])

  // --------------------------------------------------
  // BROWSER BACK BUTTON
  // --------------------------------------------------

  useEffect(() => {
    const handleBack = () => {
      setStage('landing')
      setShowNope(false)
    }

    window.addEventListener('popstate', handleBack)

    return () => {
      window.removeEventListener('popstate', handleBack)
    }
  }, [])

  // --------------------------------------------------
  // STAGE TRANSITIONS
  // --------------------------------------------------

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })

    if (stage !== 'opening') return

    const timer = window.setTimeout(() => {
      setStage('letter')
    }, calm ? 50 : 3000)

    return () => {
      window.clearTimeout(timer)
    }
  }, [stage, calm])

  // --------------------------------------------------
  // OPEN LETTER
  // --------------------------------------------------

  const openLetter = () => {
    if (stage !== 'landing') return

    window.history.pushState({ letter: 1 }, '')

    setStage('opening')

    window.dispatchEvent(new Event('celebrate'))
  }

  // --------------------------------------------------
  // CLOSE LETTER
  // --------------------------------------------------

  const closeLetter = () => {
    if (window.history.state?.letter) {
      window.history.back()
    } else {
      setStage('landing')
    }
  }

  // --------------------------------------------------
  // NOPE POPUP
  // --------------------------------------------------

  const openNopePopup = () => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null

    setShowNope(true)
  }

  const closeNopePopup = () => {
    setShowNope(false)
  }

  useEffect(() => {
    if (!showNope) {
      previousFocusRef.current?.focus()
      return
    }

    popupCloseRef.current?.focus()

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeNopePopup()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleEscape)
    }
  }, [showNope])

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <>
      <Sky calm={calm} />

      {/* MOTION CONTROL */}

      {stage !== 'opening' && (
        <button
          className="motion"
          onClick={() => setCalm((current) => !current)}
          aria-label={calm ? 'Enable animations' : 'Reduce animations'}
          aria-pressed={calm}
        >
          {calm ? 'Play motion' : 'Pause motion'}
        </button>
      )}

      {/* LANDING SCREEN */}

      {stage === 'landing' && (
        <main className="landing">
          <div className="moon" aria-hidden="true" />

          {LANTERN_POSITIONS.map((position, index) => (
            <span
              key={position}
              className="lantern"
              aria-hidden="true"
              style={
                {
                  left: `${position}%`,
                  animationDuration: `${13 + index * 3}s`,
                  animationDelay: `${index * 1.7}s`,
                } as CSSProperties
              }
            />
          ))}

          <svg
            className="hills"
            viewBox="0 0 400 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              fill="#1b1442"
              d="M0 62Q70 20 150 58T290 44T400 50V100H0Z"
            />

            <path
              fill="#090a22"
              d="M0 84Q90 52 190 80T400 70V100H0Z"
            />
          </svg>

          <div id="year" aria-hidden="true" />

          <h1>
            {'Happiest New Year Meghna!'.split(' ').map((word, index) => (
              <span
                key={`${word}-${index}`}
                style={{
                  animationDelay: `${0.2 + index * 0.18}s`,
                }}
              >
                {word}{' '}
              </span>
            ))}
          </h1>

          <p>Ek baat bolun? Sorry bolun nhi likhun?</p>

          <div className="choice-buttons">
            <button
              className="open"
              onClick={openLetter}
              type="button"
            >
              Aaho😋
            </button>

            <button
              className="nope"
              onClick={openNopePopup}
              type="button"
            >
              nope
            </button>
          </div>
        </main>
      )}

      {/* ENVELOPE OPENING ANIMATION */}

      {stage === 'opening' && (
        <div
          className="opening"
          role="status"
          aria-label="Opening your letter"
        >
          <div className="env">
            <b className="paper" />
            <b className="front" />
            <b className="flap" />
            <b className="seal">M</b>

            {Array.from({ length: 14 }, (_, index) => (
              <em
                key={index}
                style={
                  {
                    '--a': `${index * 26}deg`,
                  } as CSSProperties
                }
              />
            ))}
          </div>

          <div className="bloom" />
        </div>
      )}

      {/* LETTER READING SCREEN */}

      {stage === 'letter' && (
        <main className="reading">
          <button
            className="back"
            onClick={closeLetter}
            type="button"
          >
            Back
          </button>

          <div className="bar" aria-hidden="true" />

          <div className="medal" aria-hidden="true">
            M
          </div>

          <article aria-label="Letter from Kanishk">
            {letter}
          </article>

          <div className="end" aria-hidden="true">
            ✦ 2027 ✦
          </div>

          <button
            className="back"
            onClick={closeLetter}
            type="button"
          >
            Close the letter
          </button>
        </main>
      )}

      {/* PLAYFUL NOPE POPUP */}

      {showNope && (
        <div
          className="nope-overlay"
          onClick={closeNopePopup}
        >
          <section
            className="nope-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="nope-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={popupCloseRef}
              className="popup-close"
              onClick={closeNopePopup}
              type="button"
              aria-label="Close popup"
            >
              ✕
            </button>

            <div className="angry-face" aria-hidden="true">
              👹
            </div>

            <h2 id="nope-title">
              Haan bol👹👹
            </h2>

            <p>
              Itna sochna kya hai? 😤
            </p>

            <button
              className="popup-ok"
              onClick={closeNopePopup}
              type="button"
            >
              Achha baba 🤭
            </button>
          </section>
        </div>
      )}
    </>
  )
}
