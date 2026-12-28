import { useRef, useState } from 'react'
import { Arrow, GymImage } from './ui'

const views = [
  { name: 'Gym floor', x: 50, y: 50, zoom: 1 },
  { name: 'Cardio', x: 0, y: 94, zoom: 1.68 },
  { name: 'Squat rack', x: 7, y: 50, zoom: 2.15 },
  { name: 'Cable machines', x: 96, y: 48, zoom: 1.68 },
]

export default function GymTour({ children }) {
  const [index, setIndex] = useState(0)
  const next = useRef(null)
  const view = views[index]
  function reset() {
    setIndex(0)
    next.current.focus({ preventScroll: true })
  }

  return <div className={children ? 'tour hero-photo' : 'tour'} role="group" aria-label="Explore the gym"
    onKeyDown={event => { if (event.key === 'Escape') reset() }}>
    <div className="tour-frame" style={{
      '--tour-focus': view.x + '% ' + view.y + '%',
      transform: 'scale(' + view.zoom + ')',
    }}>
      <GymImage name="gym-interior" alt="The training floor at OneFitfinity in Clementi"
        sizes={index ? '1520px' : '100vw'} priority />
    </div>
    {children}
    <div className="tour-controls">
      {!!index && <button aria-label="Previous view" onClick={() => setIndex(index === 1 ? views.length - 1 : index - 1)}><Arrow back /></button>}
      <span aria-live="polite" aria-atomic="true">{index ? view.name : ''}</span>
      <button ref={next} className={index ? undefined : 'tour-start action'} aria-label={index ? 'Next view' : undefined}
        onClick={() => setIndex(index === views.length - 1 ? 1 : index + 1)}>
        {!index && 'Tour now'}<Arrow />
      </button>
      {!!index && <button className="close-tour" aria-label="Close gym tour" onClick={reset}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path stroke="currentColor" strokeWidth="2" d="m2 2 14 14M16 2 2 16" /></svg>
      </button>}
    </div>
  </div>
}
