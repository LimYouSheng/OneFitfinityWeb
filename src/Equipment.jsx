import { reveal } from './reveal'
import { image } from './site'

const equipment = [
  {
    title: 'Strength',
    view: 'strength',
    alt: 'Cable pulleys and lat pulldown station',
    items: ['Squat rack with pull-up handles', 'Adjustable benches', 'Cable machines', 'Lat pulldown and seated row station'],
  },
  {
    title: 'Cardio',
    view: 'cardio',
    alt: 'Treadmills and the indoor cycling bike by the window',
    items: ['Two treadmills', 'Indoor cycling bike', 'Air bike with moving handles'],
  },
  {
    title: 'Free weights',
    view: 'weights',
    alt: 'Dumbbells on the rack',
    items: ['Round and hex dumbbells', 'Kettlebells', 'Barbells and weight plates'],
  },
  {
    title: 'Conditioning',
    view: 'conditioning',
    alt: 'Medicine balls, kettlebells and battle ropes on the rear shelves',
    items: ['Battle ropes', 'Medicine balls', 'Stability ball'],
  },
]

export default function Equipment() {
  return <section id="equipment" className="inside" aria-labelledby="inside-title">
    <div className="wrap">
      <h2 id="inside-title" className="display" ref={reveal}>Inside the gym<span>.</span></h2>
      <div className="equipment-grid">
        {equipment.map(({ title, view, alt, items }) =>
          <article key={title} className="equipment" ref={reveal}>
            <div className={'equipment-photo ' + view}>
              <img src={image('gym-floor.webp')} width="5120" height="3149" loading="lazy" decoding="async" alt={alt} />
            </div>
            <h3>{title}</h3>
            <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
          </article>)}
      </div>
    </div>
  </section>
}
