// Pravi sitne, mutne verzije hero fotografija (~0,5 KB) i upisuje ih u app/data/heroPlaceholder.ts kao data URI.
// Ugrađene su u sam HTML, pa se boje slike vide od prvog trenutka, umesto crne podloge dok se prava slika učitava.
//
// Pokrenuti kad se zameni public/images/hero.jpg ili hero-mobile.jpg:
//   node scripts/hero-placeholder.mjs

import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const tiny = async (file, width) => {
  const buf = await sharp(`public/images/${file}`).resize({ width }).webp({ quality: 45 }).toBuffer()
  return `data:image/webp;base64,${buf.toString('base64')}`
}

const desktop = await tiny('hero.jpg', 32)
const mobile = await tiny('hero-mobile.jpg', 20)

await writeFile(
  'app/data/heroPlaceholder.ts',
  `// Sitne mutne verzije hero fotografija (prave ih scripts/hero-placeholder.mjs — ne menjati ručno).
// Prikazuju se ispod prave slike dok se ona učitava (components/HeroSection.vue).
export const heroPlaceholder = {
  desktop: '${desktop}',
  mobile: '${mobile}',
} as const
`,
)
console.log(`hero placeholder: desktop ${desktop.length} B, mobile ${mobile.length} B`)
