import type { ImageStore } from '.'

export default function LoadCrystalIcons(target: ImageStore) {
  const icons = import.meta.glob<string>('/src/assets/images/crystals/crystal_*.webp', {
    eager: true,
    import: 'default',
  })

  for (const [path, url] of Object.entries(icons)) {
    const match = path.match(/\/crystal_([a-z]+(?:_e)?)\.webp$/)
    if (match) {
      target.append(match[1], url)
    }
  }
}
