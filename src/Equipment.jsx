import { reveal } from './reveal'
import { image, imageSet } from './site'
import { equipmentWidths } from './photoWidths'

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
            <div className="equipment-photo">
              <img src={image(`equipment-${view}-378.webp`)} alt={alt} width="378" height="225"
                srcSet={imageSet('equipment-' + view, equipmentWidths)}
                sizes="(max-width:599px) 90vw, (max-width:1023px) calc(45.75vw - 12px), min(302px, 23vw)"
                loading="lazy" decoding="async" fetchPriority="low" />
            </div>
            <h3>{title}</h3>
            <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
          </article>)}
      </div>
    </div>
  </section>
}
