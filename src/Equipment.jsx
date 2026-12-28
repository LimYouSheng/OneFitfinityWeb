import rack from './equipment/rack.svg'
import bike from './equipment/bike.svg'
import weights from './equipment/weights.svg'
import ball from './equipment/ball.svg'
import { reveal } from './reveal'
import { Curves } from './ui'

// The equipment names also provide the text alternatives for the illustrations.
const equipment = [
  {
    title: 'Strength',
    illustration: rack,
    items: ['Squat rack with pull-up handles', 'Adjustable benches', 'Cable machines', 'Lat pulldown and seated row station'],
  },
  {
    title: 'Cardio',
    illustration: bike,
    items: ['Two treadmills', 'Indoor cycling bike', 'Air bike with moving handles'],
  },
  {
    title: 'Free weights',
    illustration: weights,
    items: ['Round and hex dumbbells', 'Kettlebells', 'Barbells and weight plates'],
  },
  {
    title: 'Conditioning',
    illustration: ball,
    items: ['Battle ropes', 'Medicine balls', 'Stability ball'],
  },
]

export default function Equipment() {
  return <section id="equipment" className="inside" aria-labelledby="inside-title">
    <div className="wrap">
      <Curves />
      <h2 id="inside-title" className="display" ref={reveal}>Inside the gym<span>.</span></h2>
      <div className="equipment-grid">
        {equipment.map(({ title, illustration, items }) =>
          <article key={title} className="equipment" ref={reveal}>
            <div className="equipment-art">
              <img src={illustration}
                width="210" height="160" alt="" loading="lazy" />
            </div>
            <div>
              <h3>{title}</h3>
              <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
          </article>)}
      </div>
    </div>
  </section>
}
