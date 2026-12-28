import Equipment from './Equipment'
import { reveal } from './reveal'
import { Arrow, CrossLink, Footer, GymImage, Header, PlanButton, Visit } from './ui'
import { Profile, Roster, TrainerImage, Trainers } from './trainers'
import { BackToTop, SitePointer } from './PageControls'
import { image, mapLink, url } from './site'

function Choices({ animate = false }) {
  return <div className="choices wrap" ref={animate ? reveal : undefined}>
    <a className="choice" href={url('membership')}>
      <GymImage name="gym-interior" alt="" sizes="(max-width:767px) 100vw, 84vw" />
      <span className="eyebrow">Gym membership</span>
      <h2 className="display">On my own <Arrow /></h2>
    </a>
    <a className="choice training" href={url('trainers')}>
      <TrainerImage id="chau" eager={!animate} small />
      <span className="eyebrow">Personal training</span>
      <h2 className="display">With a coach <Arrow /></h2>
    </a>
  </div>
}

function GymPhoto({ children }) {
  return <div className="hero-photo">
    <GymImage name="gym-interior" alt="The training floor at OneFitfinity in Clementi" sizes="100vw" priority />
    {children}
  </div>
}

function Home() {
  return <>
    <div className="landing">
      <section className="hero">
        <GymPhoto>
          <div className="hero-copy">
            <h1><img src={image('logo.svg')} alt="OneFitfinity. Our mission is to get you moving." /></h1>
            <div className="hero-caption">
              <p className="wide">Your neighbourhood gym and personal trainers at Block 105, Clementi Street 12.</p>
              <p className="short">Gym &amp; personal training in Clementi.</p>
            </div>
          </div>
        </GymPhoto>
      </section>
      <p className="path-title wrap">How do you want to train?</p>
      <Choices />
    </div>
    <Roster home />
    <Visit />
  </>
}

function Membership() {
  return <>
    <section className="plans" id="plans">
      <div className="plan-text">
        <span className="eyebrow">Gym membership</span>
        <h1 className="display">Train at your<br /><em>own pace.</em></h1>
        <p>Ten minutes on the bike or an hour with the weights? Both count. Find us at Block&nbsp;105, Clementi&nbsp;Street&nbsp;12.</p>
        <PlanButton />
        <small>Preview only. Sign-up and payment are unavailable.</small>
      </div>
      <GymPhoto />
    </section>
    <Equipment />
    <CrossLink training />
  </>
}

const milestones = [
  ['2014', 'Chau discovered a love of strength training.'],
  ['2016', 'She qualified as a personal trainer and began coaching part-time.'],
  ['2018', 'She left her corporate job to coach full-time.'],
  ['2020', 'She founded the gym to give people a place to train and support one another.'],
  ['Today', 'Chau still coaches members here in Clementi.'],
]

function About() {
  return <>
    <section className="story">
      <div className="story-inner wrap">
        <div className="story-copy">
          <span className="eyebrow">Our story</span>
          <h1 className="display">It started<br />with <em>Chau.</em></h1>
          <p>Chau didn’t always feel confident in her own skin. As she grew stronger, she began to trust what her body could do. She wanted other people to feel that way too.</p>
          <p>She started OneFitfinity so people could learn to lift without feeling judged. For Chau, the real reward is watching a client grow more confident with each movement.</p>
          <a className="link" href={url('trainers/chau')}>Meet Chau <Arrow /></a>
        </div>
        <div className="story-photo">
          <TrainerImage id="chau" alt="Chau at OneFitfinity in Clementi" eager />
        </div>
      </div>
    </section>
    <section className="journey" aria-labelledby="journey-title">
      <div className="wrap" ref={reveal}>
        <h2 className="eyebrow" id="journey-title">Chau’s journey</h2>
        <ol>{milestones.map(([year, detail]) => <li key={year}>
          <strong>{year}</strong>
          <p>{detail}</p>
        </li>)}</ol>
      </div>
    </section>
    <section className="about wrap">
      <GymImage name="storefront-front" alt="OneFitfinity’s glass storefront and sign in Clementi" sizes="(max-width:767px) 95vw, 42vw" animate />
      <div ref={reveal}>
        <span className="eyebrow">Visit us</span>
        <h2>OneFitfinity Clementi</h2>
        <p>Look for the blue and pink sign at Block 105. Behind the glass doors you’ll find two treadmills by the window, a squat rack along the mirrored wall and kettlebells at the back.</p>
        <address>105 Clementi Street 12, #01-26<br />Singapore 120105</address>
        <a className="action" href={mapLink}>Get directions <Arrow external /></a>
      </div>
    </section>
    <Choices animate />
  </>
}

function Member() {
  return <section className="info wrap">
    <span className="eyebrow">Glofox · Website preview</span>
    <h1>Member sign-in</h1>
    <p>The link to Glofox is coming soon. Existing members can continue to sign in through their usual Glofox app.</p>
    <a className="action" href={url('membership')}>Explore the gym <Arrow /></a>
  </section>
}

function Privacy() {
  return <section className="info wrap">
    <span className="eyebrow">Website preview</span>
    <h1>Privacy</h1>
    <h2>Training enquiries</h2>
    <p>Use sample details to try the form. Your entries stay in the open page. The site doesn’t send them to the gym or save them to a database.</p>
    <h2 ref={reveal}>Membership</h2>
    <p>Member sign-in, registration and payments are unavailable in this preview. This site never asks for a password or payment details.</p>
    <h2 ref={reveal}>Hosting and links</h2>
    <p>GitHub Pages hosts this website and logs visitors’ IP addresses for security. Read the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a> for details. Google Maps and Instagram apply their own privacy policies when you open their links.</p>
  </section>
}

function Missing() {
  return <section className="info wrap"><span className="eyebrow">404</span>
    <h1>Page not found</h1><a className="action" href={url()}>Back to the gym <Arrow /></a>
  </section>
}

const screens = {
  '': Home, trainers: Trainers, trainer: Profile, enquiry: () => <Profile enquiry />,
  membership: Membership, about: About, member: Member, privacy: Privacy, '404': Missing,
}

export default function App({ route, trainerId, initialTrainer }) {
  const Screen = screens[route]
  return <>
    <Header route={route} />
    <main id="main" tabIndex="-1">
      <Screen trainerId={trainerId} initialTrainer={initialTrainer} />
      {['', 'trainers', 'trainer', 'enquiry'].includes(route) &&
        <noscript>Turn on JavaScript to view trainer profiles and preview the enquiry form.</noscript>}
    </main>
    <Footer />
    <BackToTop />
    <SitePointer />
  </>
}
