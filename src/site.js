export const base = import.meta.env.BASE_URL
export const url = (slug = '') => base + (slug ? slug + '/' : '')
export const image = file => base + 'images/' + file
export const mapLink = 'https://www.google.com/maps/search/?api=1&query=OneFitfinity+105+Clementi+Street+12+Singapore+120105'
export const pages = {
  '': ['Gym and personal training in Clementi', 'See the gym floor, compare ways to train and meet the personal trainers at OneFitfinity in Clementi, Singapore.'],
  membership: ['Gym membership', 'Explore the strength and cardio equipment at our Clementi gym and learn about membership.'],
  trainers: ['Personal training', 'Find a OneFitfinity personal trainer in Clementi who suits your goals.'],
  trainer: ['Meet your trainer', 'Learn about this trainer’s approach and qualifications.'],
  enquiry: ['Personal training enquiry', 'Preview a training enquiry for the trainer you selected.'],
  about: ['About Chau and OneFitfinity', 'Follow Chau’s journey from her first strength training sessions in 2014 to founding the gym in 2020. Find OneFitfinity in Clementi, Singapore.'],
  member: ['Member sign-in', 'Preview the Glofox sign-in screen with a sample gym. Use the Glofox app for your OneFitfinity account.'],
  privacy: ['Privacy', 'How the public OneFitfinity website preview handles information.'],
  '404': ['Page not found', 'Find your way back to OneFitfinity.'],
}
export const titleFor = slug => pages[slug][0] + ' | OneFitfinity'
