export const base = import.meta.env.BASE_URL
export const url = (slug = '') => base + (slug ? slug + '/' : '')
export const image = file => base + 'images/' + file
export const imageSet = (name, widths) => widths.map(w => `${image(name + '-' + w + '.webp')} ${w}w`).join(', ')
export const mapLink = 'https://www.google.com/maps/search/?api=1&query=OneFitfinity+105+Clementi+Street+12+Singapore+120105'
export const instagram = 'https://www.instagram.com/onefitfinity_clementi/'
export const gymPhone = '+65 9772 3345'
export const gymTel = gymPhone.replaceAll(' ', '')
export const address = {
  street: '105 Clementi Street 12', unit: '#01-26', city: 'Singapore', postalCode: '120105', country: 'SG',
}
export const pages = {
  '': ['Gym and personal training in Clementi', 'Explore OneFitfinity at 105 Clementi Street 12, Singapore. Train on your own with a gym membership or find a personal trainer who suits your goals.'],
  membership: ['Gym membership in Clementi', 'Look inside OneFitfinity in Clementi, Singapore. See the squat rack, cable stations, free weights and cardio equipment before choosing a gym membership.'],
  trainers: ['Personal trainers in Clementi', 'Meet the personal trainers at OneFitfinity in Clementi. Compare coaching styles and qualifications for strength, mobility and staying active as you age.'],
  trainer: ['Meet your trainer', 'Learn about this trainer’s approach and qualifications.'],
  enquiry: ['Personal training enquiry', 'Preview a training enquiry for the trainer you selected.'],
  about: ['About Chau and our Clementi gym', 'Discover how Chau went from her first strength training sessions in 2014 to opening OneFitfinity in 2020. Find the gym at Block 105 in Clementi, Singapore.'],
  member: ['Member sign-in', 'Preview the Glofox sign-in screen with a sample gym. Use the Glofox app for your OneFitfinity account.'],
  privacy: ['Privacy', 'How the public OneFitfinity website preview handles information.'],
  '404': ['Page not found', 'Find your way back to OneFitfinity.'],
}
export const titleFor = slug => pages[slug][0] + ' | OneFitfinity'
export const profileTitle = name => name + ' – Personal trainer in Clementi | OneFitfinity'
