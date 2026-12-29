import { reveal } from './reveal'
import { useEffect, useRef, useState } from 'react'
import { address, gymPhone, gymTel, image, imageSet, instagram, mapLink, url } from './site'
import { openingHours } from './openingHours'
import { gymWidths } from './photoWidths'

export function Arrow({ external = false, back = false }) {
  return <svg className={'arrow' + (external ? ' external' : back ? ' back' : '')} width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none">
    <path d="M3 12h17m-8-8 8 8-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

export function GymImage({ name, alt, sizes, priority = false, className, animate = false }) {
  return <img ref={animate ? reveal : undefined} alt={alt} className={className} src={image(name + '-780.webp')}
    srcSet={imageSet(name, gymWidths)} sizes={sizes}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'low'} />
}

export function Curves() {
  return <svg aria-hidden="true" className="curves" viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="3">
    {Array.from({ length: 13 }, (_, i) =>
      <path key={i} d="M-8 260C-20 65 213 220 204 -10L204 -80" transform={`translate(${i * 8 - 20} ${i * 3 - 15})`} />
    )}
  </svg>
}

function Logo({ compact = false }) {
  return <a href={url()} className="logo" aria-label="OneFitfinity home">
    {compact
      ? <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64">
          <use href={image('mark.svg?header#symbol')} />
        </svg>
      : <img src={image('logo.svg')} width="138" height="83" alt="OneFitfinity" loading="lazy" fetchPriority="low" />}
  </a>
}

const navigation = [['about', 'About'], ['membership', 'Gym Membership'], ['trainers', 'Personal Training']]

export function Header({ route }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const header = useRef(null)
  const section = ['trainer','enquiry'].includes(route) ? 'trainers' : route
  useEffect(() => {
    if (!open) return
    const escape = e => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    const outside = e => { if (!header.current.contains(e.target)) setOpen(false) }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return <header className="mast" id="top" ref={header}>
    <a className="skip" href="#main">Skip to content</a>
    <div className="wrap mast-inner">
      <Logo compact />
      <a className="member" href={url('member')} aria-label="Member sign-in via Glofox"
        aria-current={section === 'member' ? 'page' : undefined}>
        <span className="member-face">
          <span>Member<br />sign-in</span>
          <span className="member-provider"><img src={image('glofox.svg')} width="155" height="48" alt="Glofox" /></span>
        </span>
      </a>
      <button ref={toggle} className="menu" aria-expanded={open} onClick={() => setOpen(!open)} aria-controls="nav" aria-label={open ? 'Close menu' : 'Open menu'}>
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d={open ? 'M4 4l18 18M4 22 22 4' : 'M1 5h24M1 13h24M1 21h24'} stroke="currentColor" strokeWidth="2"/></svg>
      </button>
      <nav id="nav" className={open ? 'expanded' : ''} aria-label="Main">
        {navigation.map(([key, label]) =>
          <a key={key} href={url(key)} aria-current={key === section ? 'page' : undefined} onClick={() => setOpen(false)}>{label}<Arrow /></a>)}
      </nav>
    </div>
  </header>
}

export function GymHours() {
  if (!openingHours.length) return null
  return <div className="gym-hours">
    <strong>Opening hours (SGT)</strong>
    <dl>{openingHours.map(({ label, time }) => <div key={label}><dt>{label}</dt><dd>{time}</dd></div>)}</dl>
  </div>
}

function GymPhone() {
  return <a className="gym-phone" href={'tel:' + gymTel}>Call <span>{gymPhone}</span></a>
}

export function GymAddress({ withPhone = false }) {
  return <address>{address.street}, <span>{address.unit}</span><br />{address.city} {address.postalCode}{withPhone && <><br /><GymPhone /></>}</address>
}

export function Footer() {
  return <footer><div className="wrap" ref={reveal}>
    <div className="foot-layout">
      <div>
        <h2>Explore</h2>
        {navigation.map(([key, label]) => <a key={key} href={url(key)}>{label}</a>)}
        <a href={url('privacy')}>Privacy</a>
      </div>
      <div><h2>Members</h2><a href={url('member')}>Member sign-in</a><a href={url('membership') + '#plans'}>Glofox plans</a></div>
      <div><h2>Visit us</h2><GymPhone /><a href={mapLink}>Get directions <Arrow external /></a><a href={instagram}>Instagram <Arrow external /></a><GymHours /></div>
    </div>
    <div className="legal">
      <span>© 2027 OneFitfinity. All rights reserved.</span>
      <GymAddress />
      <Logo />
    </div>
  </div></footer>
}

// The public example from https://www.glofox-demo.com/memberships/.
// This is not OneFitfinity's account or a verified payment sandbox.
const demoPortal = 'https://app.glofox.com/portal/#/branch/605d8432e2ff824b934b5b6c/memberships?header=memberships'

export function GlofoxDemo({ children }) {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  function show() {
    dialog.current.showModal()
    setOpen(true)
  }

  return <>
    <button className="action" aria-haspopup="dialog" aria-describedby="demo-note" onClick={show}>{children} <Arrow /></button>
    <small id="demo-note">Glofox demo only. Plans and prices are examples.</small>
    <dialog className="glofox" ref={dialog} aria-labelledby="demo-title" aria-describedby="demo-warning" onClose={() => setOpen(false)}>
      <div className="demo-bar">
        <div>
          <h2 id="demo-title">Glofox demo</h2>
          <p id="demo-warning">Sample gym only. Don’t sign in, register or pay.</p>
        </div>
        <button className="action" onClick={() => dialog.current.close()}>Close</button>
      </div>
      {open && <iframe title="Glofox demo memberships and member sign-in" src={demoPortal}
        referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin" allow="payment 'none'" />}
    </dialog>
  </>
}

export function Visit() {
  return <section className="visit" aria-labelledby="visit-title">
    <picture>
      <source media="(max-width: 767px)" srcSet={imageSet('entrance-mobile', gymWidths)} sizes="100vw" />
      <GymImage animate name="storefront-angle" alt="The glass entrance and illuminated OneFitfinity sign in Clementi" sizes="45vw" />
    </picture>
    <div className="visit-text" ref={reveal}>
      <span className="eyebrow">OneFitfinity Clementi</span>
      <h2 className="display" id="visit-title">First visit?</h2>
      <div className="answers">
        <details open><summary>Where can I see prices?</summary><p>Glofox lists current membership prices and terms for our Clementi gym.</p><a className="link" href={url('membership') + '#plans'}>Explore memberships <Arrow /></a></details>
        <details><summary>How do I contact a trainer?</summary><p>Choose a trainer and select “Enquire about training” to preview the form. Sending is disabled in this draft.</p><a className="link" href={url('trainers')}>Meet the trainers <Arrow /></a></details>
        <details><summary>What equipment is there?</summary><p>Try the squat rack and cable machines for strength work, the treadmills and bikes for cardio, or battle ropes for conditioning.</p><a className="link" href={url('membership') + '#equipment'}>Inside the gym <Arrow /></a></details>
      </div>
      <GymAddress withPhone />
      <GymHours />
      <a className="action" href={mapLink}>Get directions <Arrow external /></a>
    </div>
  </section>
}

export function TrainingPaths({ route }) {
  return <section className="paths" aria-label="Ways to train" ref={reveal}>
    <a href={route === 'membership' ? '#plans' : url('membership')}>
      <Curves />
      <div><h2 className="display">Gym membership</h2><p>Train at your own pace.</p></div>
      <span className="path-arrow"><Arrow /></span>
    </a>
    <a href={route === 'trainers' ? '#roster-title' : url('trainers')}>
      <Curves />
      <div><h2 className="display">Personal training</h2><p>Work one-on-one with a coach.</p></div>
      <span className="path-arrow"><Arrow /></span>
    </a>
  </section>
}
