import { Arrow, CrossLink, Footer, GymImage, Header, Movement, PlanButton, Visit } from './ui'
import { Profile, Roster, Trainers } from './trainers'
import { mapLink, url } from './site'

function Choices() {
  return <div className="choices wrap">
    <a className="choice" href={url('membership')}>
      <Movement />
      <div>
        <h2>Gym membership</h2>
        <p className="wide">Explore the gym and view plans on Glofox.</p>
        <p className="short">See the gym and explore plans.</p>
      </div>
      <span className="disc"><Arrow /></span>
    </a>
    <a className="choice training" href={url('trainers')}>
      <Movement stretch />
      <div>
        <h2>Personal training</h2>
        <p className="wide">Choose a trainer and preview an enquiry.</p>
        <p className="short">Meet the team and enquire.</p>
      </div>
      <span className="disc"><Arrow /></span>
    </a>
  </div>
}

function Home() {
  return <>
    <div className="landing">
      <section className="hero">
        <div className="hero-photo">
          <GymImage name="gym-interior" alt="The training floor at OneFitfinity, with free weights, racks and cardio machines" sizes="(max-width:767px) 100vw, 54vw" priority />
        </div>
        <div className="wrap">
          <span className="eyebrow">OneFitfinity <span>/</span> Singapore</span>
          <h1 className="display">Your gym in <em>Clementi.</em></h1>
          <p className="wide">Train on your own or work one-to-one with a personal trainer.</p>
          <p className="short">Train solo or with a personal trainer.</p>
        </div>
      </section>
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
        <Movement />
        <span className="eyebrow">Gym membership</span>
        <h1 className="display">Train in<br />Clementi.</h1>
        <p>Choose a plan that fits your routine. Check current prices and terms on Glofox before you join.</p>
        <PlanButton />
        <small>Preview only. Sign-up and payment are unavailable.</small>
      </div>
      <GymImage name="gym-interior" alt="Strength and cardio equipment in the Clementi gym" sizes="(max-width:767px) 100vw, 52vw" priority />
    </section>
    <section className="inside wrap">
      <h2 className="eyebrow">Inside the gym</h2>
      <div>
        <article><h3>Strength</h3><p>Build up your lifts with squat racks and cable machines.</p></article>
        <article><h3>Cardio</h3><p>Warm up on the treadmill or get your heart rate up on a bike.</p></article>
        <article><h3>Free weights</h3><p>Choose from dumbbells, barbells and kettlebells.</p></article>
      </div>
    </section>
    <CrossLink training />
  </>
}

function About() {
  return <>
    <section className="about wrap">
      <GymImage name="storefront-front" alt="OneFitfinity’s glass storefront and sign in Clementi" sizes="(max-width:767px) 95vw, 42vw" priority />
      <div>
        <span className="eyebrow">About us</span>
        <h1>OneFitfinity<br />Clementi</h1>
        <p>Our mission is to get you moving. Train at your own pace with free weights, machines and cardio equipment, or work alongside a personal trainer.</p>
        <a className="action" href={mapLink}>Get directions <Arrow external /></a>
      </div>
    </section>
    <Choices />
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
    <h2>Membership</h2>
    <p>Member sign-in, registration and payments are unavailable in this preview. This site never asks for a password or payment details.</p>
    <h2>Hosting and links</h2>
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
  </>
}
