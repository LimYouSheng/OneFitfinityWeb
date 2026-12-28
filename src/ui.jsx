import { useEffect, useRef, useState } from 'react'
import { image, mapLink, url } from './site'

export function Arrow({ external = false, back = false }) {
  return <svg className={'arrow' + (external ? ' external' : back ? ' back' : '')} width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none">
    <path d="M3 12h17m-8-8 8 8-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

export function GymImage({ name, alt, sizes, priority = false, className }) {
  return <img alt={alt} className={className} src={image(name + '-780.webp')}
    srcSet={`${image(name + '-780.webp')} 780w, ${image(name + '-1520.webp')} 1520w`}
    sizes={sizes} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} />
}

export function Movement({ stretch = false }) {
  return <svg aria-hidden="true" className="figure" viewBox="0 0 240 240" fill="currentColor">
    {stretch ? <>
      <circle cx="104" cy="60" r="17" />
      <path d="M37 39C122-8 186 51 169 123C165 140 137 140 136 119C133 89 149 30 37 39ZM45 175C53 113 96 81 140 83C165 84 155 105 138 105C97 105 67 127 45 175ZM22 183C54 188 97 165 122 125C136 103 161 101 169 121C184 160 193 184 226 205C177 196 156 163 145 148C116 183 70 200 22 183Z" />
      <path d="M190 84Q184 44 151 24M207 75Q202 50 190 37" stroke="currentColor" strokeWidth="3" fill="none" />
    </> : <>
      <circle cx="136" cy="55" r="17" />
      <path d="M25 55C56 72 82 81 116 77C161 73 193 42 213 6C207 45 178 73 148 92C124 107 125 129 107 141C97 145 81 132 87 119C92 108 95 103 101 99C72 95 38 82 25 55ZM7 186C54 178 65 149 89 127C117 101 155 96 185 105C201 110 201 123 195 139C189 157 176 174 164 187C171 157 174 143 174 132C154 126 128 132 105 150C76 174 49 192 7 186Z" />
      <path d="M32 166Q50 160 60 147M37 151L51 140" stroke="currentColor" strokeWidth="3" fill="none"/>
    </>}
  </svg>
}

function Logo() {
  return <a href={url()} className="logo" aria-label="OneFitfinity home">
    <img src={image('logo.svg')} width="138" height="83" alt="OneFitfinity" />
  </a>
}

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
      <Logo />
      <a className="member" href={url('member')} aria-current={section === 'member' ? 'page' : undefined}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#00B487"/><g stroke="currentColor" strokeWidth="1.7"><circle cx="16" cy="12" r="3.6"/><path d="M9 23c0-8 14-8 14 0"/></g>
        </svg>
        <span>Member sign-in<small>For Glofox members</small></span>
      </a>
      <button ref={toggle} className="menu" aria-expanded={open} onClick={() => setOpen(!open)} aria-controls="nav" aria-label={open ? 'Close menu' : 'Open menu'}>
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d={open ? 'M4 4l18 18M4 22 22 4' : 'M1 5h24M1 13h24M1 21h24'} stroke="currentColor" strokeWidth="2"/></svg>
      </button>
      <nav id="nav" className={open ? 'expanded' : ''} aria-label="Main">
        {[['membership','Gym Membership'],['trainers','Personal Training'],['about','About']].map(([key, label]) =>
          <a key={key} href={url(key)} aria-current={key === section ? 'page' : undefined} onClick={() => setOpen(false)}>{label}<Arrow /></a>)}
      </nav>
    </div>
  </header>
}

export function Footer() {
  return <footer><div className="wrap">
    <div className="foot-layout">
      <div className="foot-brand"><Logo /><span>Clementi, Singapore</span></div>
      <div><h2>Explore</h2><a href={url('membership')}>Gym Membership</a><a href={url('trainers')}>Personal Training</a><a href={url('about')}>About</a></div>
      <div><h2>Members</h2><a href={url('member')}>Member sign-in</a><a href={url('membership') + '#plans'}>Glofox plans</a></div>
      <div><h2>Visit us</h2><a href={mapLink}>Get directions <Arrow external /></a><a href="https://www.instagram.com/onefitfinity_clementi/">Instagram <Arrow external /></a></div>
    </div>
    <div className="legal"><span>© OneFitfinity</span><a href={url('privacy')}>Privacy</a><a href="#main">Back to top <Arrow /></a></div>
  </div></footer>
}

export function PlanButton() {
  const dialog = useRef(null)
  return <>
    <button className="action" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>View plans on Glofox <Arrow external /></button>
    <dialog ref={dialog} aria-labelledby="plans-title">
      <span className="eyebrow">Website preview</span>
      <h2 id="plans-title">Gym membership</h2>
      <p>Our Glofox link is not connected yet. Live prices, plans and checkout are unavailable in this preview.</p>
      <button className="action" onClick={() => dialog.current.close()}>Close</button>
    </dialog>
  </>
}

export function Visit() {
  return <section className="visit" aria-labelledby="visit-title">
    <GymImage name="storefront-angle" alt="The glass entrance and illuminated OneFitfinity sign in Clementi" sizes="(max-width: 760px) 100vw, 45vw" />
    <div className="visit-text">
      <span className="eyebrow">OneFitfinity Clementi</span>
      <h2 className="display" id="visit-title">First visit?</h2>
      <div className="answers">
        <details open><summary>Where can I see prices?</summary><p>Glofox lists current membership prices and terms for our Clementi gym.</p><a className="link" href={url('membership') + '#plans'}>Explore memberships <Arrow /></a></details>
        <details><summary>How do I contact a trainer?</summary><p>Choose a trainer and select “Enquire about training” to preview the form. Sending is disabled in this draft.</p><a className="link" href={url('trainers')}>Meet the trainers <Arrow /></a></details>
        <details><summary>What equipment is there?</summary><p>Use the free weights, squat racks and cable machines for strength work, or try the treadmills and bikes for cardio.</p></details>
      </div>
      <a className="action" href={mapLink}>Get directions <Arrow external /></a>
    </div>
  </section>
}

export function CrossLink({ training = false }) {
  return <aside className={'cross' + (training ? ' cross-training' : '')}>
    <div className="wrap">
      <Movement stretch={training} />
      <div><span className="eyebrow">{training ? 'Personal training' : 'Gym membership'}</span>
      <h2>{training ? 'Want some guidance?' : 'Prefer to train solo?'}</h2></div>
      <a className="action" href={url(training ? 'trainers' : 'membership')}>{training ? 'Meet our trainers' : 'View memberships'} <Arrow /></a>
    </div>
  </aside>
}
