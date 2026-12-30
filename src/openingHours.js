import configuration from './opening-hours.json' with { type: 'json' }

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/

// Build visible hours and search data from the same confirmed Singapore week.
export function gymHours(weekly) {
  if (weekly === null) return []
  if (!weekly || Object.keys(weekly).length !== 7) throw new Error('Expected all seven opening days')
  const groups = []
  for (const day of days) {
    const hours = weekly[day]
    if (hours !== null && (!Array.isArray(hours) || hours.length !== 2 ||
      !hours.every(t => typeof t === 'string') || !clock.test(hours[0]) ||
      !(clock.test(hours[1]) || hours[1] === '24:00') || hours[0] >= hours[1])) {
      throw new Error('Invalid opening hours for ' + day)
    }
    const midnight = hours?.[1] === '24:00'
    const time = hours ? hours[0] + '–' + (midnight ? 'midnight' : hours[1]) : 'Closed'
    if (groups.at(-1)?.time === time) groups.at(-1).days.push(day)
    else groups.push({ days: [day], time, hours })
  }
  return groups.map(({ days, time, hours }) => ({
    label: days.length === 7 ? 'Daily' : days.length === 1 ? days[0] : days[0].slice(0, 3) + '–' + days.at(-1).slice(0, 3),
    time,
    specification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days.map(day => 'https://schema.org/' + day),
      opens: hours?.[0] ?? '00:00',
      // An earlier closing clock time denotes the following day in search data.
      closes: hours?.[1] === '24:00' ? '00:00' : hours?.[1] ?? '00:00',
    },
  }))
}

export const openingHours = gymHours(configuration.weekly)
