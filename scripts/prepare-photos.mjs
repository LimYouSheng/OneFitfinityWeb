import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { equipmentWidths, gymWidths, portraitWidths } from '../src/photoWidths.js'

// Run manually against the private originals. The public build only needs WebP files.
const root = process.argv[2]
if (!root) throw new Error('Pass the directory containing gym/ and portraits/')

// A poster may carry colour instructions outside the embedded JPEG.
// Use its RGB export in that case, so a CMYK photo cannot be inverted.
const trainers = JSON.parse(readFileSync('public/content/trainers.json', 'utf8'))
const portraits = trainers.map(({ id }) => {
  if (!/^[a-z]+(-[a-z]+)*$/.test(id)) throw new Error('Invalid trainer slug')
  const name = 'portraits/' + id
  const source = name + (existsSync(join(root, name + '.png')) ? '.png' : '.jpg')
  const space = execFileSync('magick', ['identify', '-ping', '-format', '%[colorspace]', join(root, source)])
  if (space.toString() === 'CMYK') throw new Error('Export the poster photo as RGB to ' + name + '.png')
  return { id, source }
})

function prepare(source, name, widths, quality, crop) {
  for (const width of widths) {
    execFileSync('magick', [
      join(root, source), '-auto-orient', '-colorspace', 'sRGB',
      ...(crop ? ['-crop', crop, '+repage'] : []),
      '-resize', width + 'x>', '-strip', '-define', 'webp:method=6', '-quality', String(quality),
      `public/images/${name}-${width}.webp`,
    ])
  }
}

// JPEG for link previews in messaging apps. These files are never page images.
mkdirSync('public/share', { recursive: true })
function share(source, name, size, gravity) {
  execFileSync('magick', [
    join(root, source), '-auto-orient', '-colorspace', 'sRGB',
    '-resize', size + '^', '-gravity', gravity, '-extent', size, '-strip',
    '-sampling-factor', '4:2:0', '-quality', '82', 'public/share/' + name + '.jpg',
  ])
}
share('gym/gym-interior.jpg', 'gym', '1200x630', 'Center')
share('gym/storefront-front.jpg', 'entrance', '1200x630', 'North')

for (const name of ['gym-interior', 'storefront-angle', 'storefront-front']) {
  prepare('gym/' + name + '.jpg', name, gymWidths, 76)
}

// Phones show at most 63% of the image width in height, anchored 24% from the top.
// Crop around the same anchor so the CSS still works on wider phones.
prepare('gym/storefront-angle.jpg', 'entrance-mobile', gymWidths, 76, '3024x1906+0+510')

// Same framing as the original zoomed views of the 5120 x 3149 training floor.
const views = {
  strength: [2.60, .91, .33],
  cardio: [2.77, .10, .99],
  weights: [5.25, 1, 1],
  conditioning: [6.44, .36, .55],
}
for (const [view, [zoom, x, y]] of Object.entries(views)) {
  const width = Math.round(5120 / zoom)
  const height = Math.round(5120 / zoom / 1.68)
  const left = Math.round((5120 - width) * x)
  const top = Math.round((3149 - height) * y)
  prepare('gym/gym-interior.jpg', 'equipment-' + view, equipmentWidths, 82,
    `${width}x${height}+${left}+${top}`)
}

for (const { id, source } of portraits) {
  prepare(source, id, portraitWidths, 80)
  share(source, 'trainer-' + id, '840x840', 'North')
}
