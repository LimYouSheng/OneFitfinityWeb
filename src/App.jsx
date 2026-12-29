import Equipment from './Equipment'
import { reveal } from './reveal'
import { Arrow, Footer, GlofoxDemo, GymAddress, GymHours, GymImage, Header, TrainingPaths, Visit } from './ui'
import { Profile, Roster, TrainerImage } from './trainers'
import { BackToTop, SitePointer } from './PageControls'
import { image, mapLink, url } from './site'

function Choices() {
  return <div className="choices wrap">
    <a className="choice" href={url('membership')}>
      <GymImage name="gym-interior" alt="" sizes="100vw" />
      <span className="eyebrow">Gym membership</span>
      <h2 className="display">On my own <Arrow /></h2>
    </a>
    <a className="choice training" href={url('trainers')}>
      <TrainerImage id="chau" eager sizes="(max-width:767px) 54vw, min(390px, 28vw)" />
      <span className="eyebrow">Personal training</span>
      <h2 className="display">With a coach <Arrow /></h2>
    </a>
  </div>
}

function GymPhoto({ children, sizes = '100vw' }) {
  return <div className="hero-photo">
    <GymImage name="gym-interior" alt="The training floor at OneFitfinity in Clementi" sizes={sizes} priority />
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
        <GlofoxDemo>View plans on Glofox</GlofoxDemo>
      </div>
      <GymPhoto sizes="(max-width:767px) 100vw, 58vw" />
    </section>
    <Equipment />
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
          <TrainerImage id="chau" alt="Chau at OneFitfinity in Clementi" sizes="(max-width:767px) 100vw, min(590px, 42.1vw)" eager />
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
      <GymImage name="storefront-front" alt="OneFitfinity’s glass storefront and sign in Clementi" sizes="(max-width:767px) 90vw, min(576px, 41.2vw)" animate />
      <div ref={reveal}>
        <span className="eyebrow">Visit us</span>
        <h2>OneFitfinity Clementi</h2>
        <p>Look for the blue and pink sign at Block 105. Behind the glass doors you’ll find two treadmills by the window, a squat rack along the mirrored wall and kettlebells at the back.</p>
        <GymAddress withPhone />
        <GymHours />
        <a className="action" href={mapLink}>Get directions <Arrow external /></a>
      </div>
    </section>
  </>
}

function InfoPage({ label, title, children }) {
  return <section className="info">
    <div className="page-intro">
      <span className="eyebrow">{label}</span>
      <h1>{title}</h1>
    </div>
    <div className="wrap">{children}</div>
  </section>
}

function Member() {
  return <InfoPage label="Glofox · Website preview" title="Member sign-in">
    <p>For your OneFitfinity account, use the Glofox app.</p>
    <p>To preview the sign-in screen, open the demo and select <strong>Login / Register</strong>.</p>
    <GlofoxDemo>Open Glofox demo</GlofoxDemo>
  </InfoPage>
}

function Privacy() {
  return <InfoPage label="Website preview" title="Privacy">
    <h2>Training enquiries</h2>
    <p>Use sample details to try the form. Your entries stay in the open page. The site doesn’t send them to the gym or save them to a database.</p>
    <h2 ref={reveal}>Membership</h2>
    <p>Opening the demo loads a sample gym from Glofox. Glofox receives your IP address and browser information and may use cookies. Anything you enter in the demo goes directly to Glofox. Don’t enter personal details, passwords or payment information.</p>
    <h2 ref={reveal}>Hosting and links</h2>
    <p>GitHub Pages hosts this website and logs visitors’ IP addresses for security. Read the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a> for details. Google Maps and Instagram apply their own privacy policies when you open their links.</p>
  </InfoPage>
}

function Missing() {
  return <InfoPage label="404" title="Page not found">
    <a className="action" href={url()}>Back to the gym <Arrow /></a>
  </InfoPage>
}

const screens = {
  '': Home, trainers: Roster, trainer: Profile, enquiry: () => <Profile enquiry />,
  membership: Membership, about: About, member: Member, privacy: Privacy, '404': Missing,
}

export default function App({ route, trainerId, initialRows }) {
  const Screen = screens[route]
  return <>
    <Header route={route} />
    <main id="main" tabIndex="-1">
      <Screen trainerId={trainerId} initialRows={initialRows} />
      {route === 'trainers' && <noscript>Turn on JavaScript to filter trainers by goal.</noscript>}
      {route === 'enquiry' && <noscript>Turn on JavaScript to preview the enquiry form.</noscript>}
      <TrainingPaths route={route} />
    </main>
    <Footer />
    <BackToTop />
    <SitePointer />
  </>
}
