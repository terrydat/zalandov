import { readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.svg', '.webp']

function getLogosFromDir(dir: string, basePath: string): string[] {
  const files = readdirSync(dir, { withFileTypes: true })
  return files
    .filter((f) => f.isFile() && IMAGE_EXT.some((ext) => f.name.toLowerCase().endsWith(ext)))
    .map((f) => `${basePath}/${f.name}`)
}

export default defineEventHandler(() => {
  try {
    const root = join(process.cwd(), 'public', 'images')
    const brandsDir = join(root, 'brands')
    let logos: string[] = []
    if (existsSync(brandsDir)) logos = getLogosFromDir(brandsDir, '/images/brands')
    if (logos.length === 0 && existsSync(root)) {
      logos = getLogosFromDir(root, '/images')
        .filter((p) => !p.match(/\d{10,}/) && !p.toLowerCase().includes('avatar'))
    }
    return { success: true, logos }
  } catch (e) {
    return { success: true, logos: [] }
  }
})
