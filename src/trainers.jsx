import { reveal } from './reveal'
import { useEffect, useState } from 'react'
import { Arrow, Curves } from './ui'
import { base, image, imageSet, profileTitle, url } from './site'
import { portraitWidths } from './photoWidths'

// Topics reflect the trainers’ published introductions and qualifications.
const goals = {
  'Build strength': ['alan', 'alson', 'huang-min', 'sebastian', 'vickee', 'yingni'],
  'Improve mobility': ['alson', 'sebastian', 'yingni'],
  'Start a routine': ['alan', 'chau', 'synn', 'sebastian'],
  'Stay active as I age': ['alson', 'chau', 'huang-min', 'sebastian', 'synn'],
}
const featured = ['alan', 'yingni', 'huang-min', 'alson']

// Pages uses an approved public snapshot. Replace the source with the public API before launch.
function useRoster(initialRows = null) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ rows: initialRows, waiting: false, failed: false })
  useEffect(() => {
    let active = true
    let request
    async function read() {
      if (request) return
      request = new AbortController()
      const timeout = setTimeout(() => request.abort(), 10000)
      const shimmer = setTimeout(() => {
        if (active) setState(s => s.rows ? s : { ...s, waiting: true })
      }, 350)
      try {
        const response = await fetch(base + 'content/trainers.json', { cache: 'no-cache', signal: request.signal })
        if (!response.ok) throw new Error('Unable to load trainers')
        const rows = await response.json()
        if (!Array.isArray(rows) || !rows.every(t => t && /^[a-z-]+$/.test(t.id) && t.name && t.bio && Array.isArray(t.qualifications))) {
          throw new Error('Incomplete trainer data')
        }
        if (active) setState({ rows, waiting: false, failed: false })
      } catch {
        if (active) setState(s => (s.rows ? s : { rows: null, waiting: false, failed: true }))
      } finally {
        clearTimeout(shimmer)
        clearTimeout(timeout)
        request = null
      }
    }
    const visible = () => { if (document.visibilityState === 'visible') read() }
    const restore = event => { if (event.persisted) read() }
    read()
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('pageshow', restore)
    return () => {
      active = false
      request?.abort()
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('pageshow', restore)
    }
  }, [attempt])
  return { ...state, retry() {
    setState({ rows: null, waiting: false, failed: false })
    setAttempt(n => n + 1)
  } }
}

const cardSizes = '(max-width:359px) 90vw, (max-width:767px) calc(45vw - 6px), (max-width:1023px) 30vw, min(310px, 22vw)'

export function TrainerImage({ id, sizes = '(max-width:767px) 90vw, min(602px, 43vw)', eager = false, alt = '' }) {
  return <img className="portrait" alt={alt} src={image(id + '-440.webp')}
    srcSet={imageSet(id, portraitWidths)} sizes={sizes}
    loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

function Unavailable({ retry }) {
  return <div className="notice" role="status">
    {retry ? <>We couldn’t load the trainers. <button className="link" onClick={retry}>Try again <Arrow /></button></>
      : <>No trainer profiles are available right now.</>}
  </div>
}

const profileUrl = t => url('trainers/' + t.id)
const enquiryUrl = t => url('enquiry') + '?trainer=' + encodeURIComponent(t.id)

export function Roster({ home = false, initialRows }) {
  const { rows, failed, waiting, retry } = useRoster(initialRows)
  const [goal, setGoal] = useState('All')
  const matches = goals[goal] ? rows?.filter(t => goals[goal].includes(t.id)) : rows
  const people = !home || !rows ? matches : [...rows].sort((a,b) => {
    const order = id => featured.includes(id) ? featured.indexOf(id) : featured.length
    return order(a.id) - order(b.id)
  }).slice(0,4)
  return <section className={'roster ' + (home ? 'featured wrap' : 'directory')} aria-labelledby="roster-title">
    {home ? <div ref={reveal}>
      <span className="eyebrow">Personal training</span>
      <div className="section-title">
        <h2 id="roster-title" className="display">Meet the trainers</h2>
        <a className="link" href={url('trainers')}>View all <span>trainers</span> <Arrow /></a>
      </div>
    </div> : <div className="directory-head">
      <Curves />
      <div className="wrap">
        <span className="eyebrow">Personal training</span>
        <h1 id="roster-title" className="display">Find your <em>trainer.</em></h1>
        <p>What would you like to work on?</p>
        <div className="goals" role="group" aria-label="Training goals">
          {['All', ...Object.keys(goals)].map(label =>
            <button key={label} aria-pressed={label === goal} onClick={() => setGoal(label)}>{label}</button>)}
        </div>
        <span role="status" className="sr-only">{people && people.length + ' trainers'}</span>
      </div>
    </div>}
    {failed || people?.length === 0 ? <Unavailable retry={failed ? retry : null} /> :
      <div className={home ? 'cards' : 'cards wrap'} aria-busy={!people}>
        {people ? people.map((t,i) => <a key={t.id} ref={reveal} className="card" href={profileUrl(t)}>
          <div className="card-photo"><TrainerImage id={t.id} sizes={cardSizes} eager={!home && i < 4} /></div>
          <div className="card-text"><strong>{t.name}</strong><Arrow /><span>{t.focus}</span></div>
        </a>) : Array.from({length:home ? 4 : 8},(_,i) =>
          <div key={i} className={'placeholder' + (waiting ? ' shimmer' : '')} aria-hidden="true">
            <div className="card-photo"/><div className="card-text"><strong>&nbsp;</strong><span>&nbsp;</span></div>
          </div>)}
      </div>}
  </section>
}

function Enquiry({ trainer }) {
  const [review, setReview] = useState(false)
  const [form, setForm] = useState({ name:'', email:'', goals:'' })
  const field = key => ({
    value: form[key],
    onChange: e => setForm({ ...form, [key]:e.target.value }),
  })
  return <>
    <span className="eyebrow">Enquiry preview</span>
    <h1>Train with {trainer.name}</h1>
    <p className="preview-note">Preview only. Use sample details. Nothing is sent to the gym.</p>
    {review ? <div className="enquiry-review">
      <h2 role="status">Your preview</h2>
      <dl><dt>Name</dt><dd>{form.name}</dd><dt>Email</dt><dd>{form.email}</dd>
        {form.goals && <><dt>Training goals</dt><dd>{form.goals}</dd></>}</dl>
      <button className="action" onClick={() => setReview(false)}>Edit preview</button>
    </div> : <form autoComplete="off" onSubmit={e => {e.preventDefault(); setReview(true)}}>
      <label>Name<input required pattern=".*\S.*" maxLength={100} {...field('name')} /></label>
      <label>Email<input required type="email" maxLength={254} {...field('email')} /></label>
      <label>Your training goals (optional)<textarea rows="4" maxLength={600} {...field('goals')} /></label>
      <button type="submit" className="action">Preview enquiry <Arrow /></button>
    </form>}
  </>
}

export function Profile({ enquiry = false, initialRows, trainerId = initialRows?.[0]?.id }) {
  const { rows, waiting, failed, retry } = useRoster(initialRows)
  const selected = enquiry && rows ? new URLSearchParams(window.location.search).get('trainer') : trainerId
  const t = rows?.find(p => p.id === selected)
  const back = enquiry && t
  useEffect(() => {
    if (t) document.title = enquiry ? 'Train with ' + t.name + ' | OneFitfinity' : profileTitle(t.name)
    else if (rows) document.title = 'Trainer unavailable | OneFitfinity'
  }, [t, enquiry, rows])
  return <div className="profile-page">
    <div className="page-intro">
      <a className="link" href={back ? profileUrl(t) : url('trainers')}><Arrow back /> {back ? 'Back to ' + t.name : 'All trainers'}</a>
    </div>
    <div className="wrap">
      {failed ? <Unavailable retry={retry} /> : !rows ? <div className={'profile-wait' + (waiting ? ' shimmer' : '')} aria-label="Loading trainer" aria-busy="true" /> :
        !t ? <h1>This trainer profile is unavailable.</h1> :
        enquiry ? <div className="profile enquiry">
          <TrainerImage id={t.id} eager />
          <div><Enquiry trainer={t} /></div>
        </div> :
        <article className="poster">
          <div className="poster-photo"><TrainerImage id={t.id} alt={t.name + ', personal trainer at OneFitfinity Clementi'} eager /></div>
          <div className="poster-copy">
            <div className="intro-strip"><span>Talk to me, I am </span><h1>{t.name}</h1></div>
            <p className="bio">{t.bio}</p>
            <div ref={reveal}>
              <h2>Personal qualifications</h2>
              <ul>{t.qualifications.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
            <a ref={reveal} className="action" href={enquiryUrl(t)}>Enquire about training <Arrow /></a>
          </div>
        </article>}
    </div>
  </div>
}
