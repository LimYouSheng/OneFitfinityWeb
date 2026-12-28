import Equipment from './Equipment'
import GymTour from './GymTour'
import { reveal } from './reveal'
import { Arrow, CrossLink, Footer, GymImage, Header, Curves, PlanButton, Visit } from './ui'
import { Profile, Roster, Trainers } from './trainers'
import { mapLink, url } from './site'

function Choices() {
  return <div className="choices wrap">
    <a ref={reveal} className="choice" href={url('membership')}>
      <Curves />
      <div>
        <h2>Gym membership</h2>
        <p className="wide">Walk the floor. Find your plan on Glofox.</p>
        <p className="short">See the gym and explore plans.</p>
      </div>
      <span className="disc"><Arrow /></span>
    </a>
    <a ref={reveal} className="choice training" href={url('trainers')}>
      <Curves />
      <div>
        <h2>Personal training</h2>
        <p className="wide">Get to know the people behind the coaching.</p>
        <p className="short">Get to know our trainers.</p>
      </div>
      <span className="disc"><Arrow /></span>
    </a>
  </div>
}

function Home() {
  return <>
    <div className="landing">
      <section className="hero">
        <div className="hero-photo"><GymTour /></div>
        <div className="wrap">
          <h1 className="display"><span className="eyebrow">Our mission is to</span>Get you <em>moving.</em></h1>
          <p className="wide">Your neighbourhood gym and personal trainers at Block 105, Clementi Street 12.</p>
          <p className="short">Gym &amp; personal training in Clementi.</p>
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
      <div className="plan-text" ref={reveal}>
        <Curves />
        <span className="eyebrow">Gym membership</span>
        <h1 className="display">Train at your<br />own pace.</h1>
        <p>Start with a walk on the treadmill or head straight for the squat rack. Take a look around our Clementi gym, then compare plans on Glofox.</p>
        <PlanButton />
        <small>Preview only. Sign-up and payment are unavailable.</small>
      </div>
      <GymTour />
    </section>
    <Equipment />
    <CrossLink training />
  </>
}

function About() {
  return <>
    <section className="about wrap">
      <GymImage name="storefront-front" alt="OneFitfinity’s glass storefront and sign in Clementi" sizes="(max-width:767px) 95vw, 42vw" priority />
      <div ref={reveal}>
        <span className="eyebrow">About us</span>
        <h1>OneFitfinity<br />Clementi</h1>
        <p>Look for the blue and pink sign at Block 105. Behind the glass doors you’ll find two treadmills by the window, a squat rack along the mirrored wall and kettlebells at the back.</p>
        <address>105 Clementi Street 12, #01-26<br />Singapore 120105</address>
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
  </>
}
