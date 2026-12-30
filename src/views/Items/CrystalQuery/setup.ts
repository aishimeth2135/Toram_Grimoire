import type { BagCrystal } from '@/lib/Items/BagItem'
import type { CrystalTree, createCrystalForest } from '@/lib/Items/CrystalTree'

export type CrystalForest = ReturnType<typeof createCrystalForest>

export function groupCrystals(forest: CrystalForest, items: BagCrystal[], byStat: boolean) {
  const matchingTrees = new Set<CrystalTree>()
  const singles = new Map<number, BagCrystal[]>()
  for (const item of items) {
    const tree = forest.treeById.get(item.id)
    if (tree) {
      matchingTrees.add(tree)
    } else {
      const group = singles.get(item.category) ?? []
      group.push(item)
      singles.set(item.category, group)
    }
  }

  // 能力搜尋已依數值遞減排序，每棵樹第一次出現時即為最高命中值。
  const trees = byStat
    ? [...matchingTrees]
    : forest.trees
        .filter(tree => matchingTrees.has(tree))
        .sort((left, right) => left.root.crystal.category - right.root.crystal.category)
  const categories = [...singles.keys()].sort((left, right) => left - right)
  const standalone = categories.flatMap(category => singles.get(category)!)
  return { trees, standalone, matched: new Set(items.map(item => item.id)) }
}

export function crystalBatchEnds(trees: CrystalTree[], singles: number) {
  const size = 30
  const ends: number[] = []
  let count = 0
  for (const tree of trees) {
    const start = ends.at(-1) ?? 0
    if (count > start && count + tree.crystals.length - start > size) {
      ends.push(count)
    }
    count += tree.crystals.length
  }

  const total = count + singles
  if (count - (ends.at(-1) ?? 0) >= size) {
    ends.push(count)
  }
  while ((ends.at(-1) ?? 0) < total) {
    ends.push(Math.min((ends.at(-1) ?? 0) + size, total))
  }
  return ends
}
