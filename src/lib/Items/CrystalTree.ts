import type { BagCrystal } from './BagItem'

export interface CrystalTreeNode {
  crystal: BagCrystal
  children: CrystalTreeNode[]
}

export interface CrystalTree {
  root: CrystalTreeNode
  crystals: BagCrystal[]
}

export function findCrystalCycles(links: ReadonlyMap<string, string>) {
  const verified = new Set<string>()
  const cycles = new Set<string>()
  for (const id of links.keys()) {
    if (verified.has(id)) {
      continue
    }

    const path = new Set<string>()
    let current: string | undefined = id
    while (current && !verified.has(current) && !path.has(current)) {
      path.add(current)
      current = links.get(current)
    }

    // 只隔離環上的節點，保留通往環的其他分支。
    while (current && path.has(current) && !cycles.has(current)) {
      cycles.add(current)
      current = links.get(current)
    }
    for (const visited of path) {
      verified.add(visited)
    }
  }
  return cycles
}

export function createCrystalForest(crystals: BagCrystal[]) {
  const nodes = new Map<string, CrystalTreeNode>()
  for (const crystal of crystals) {
    nodes.set(crystal.id, { crystal, children: [] })
  }
  for (const node of nodes.values()) {
    const parent = node.crystal.enhancerId
    if (parent) {
      nodes.get(parent)?.children.push(node)
    }
  }

  const trees: CrystalTree[] = []
  const treeById = new Map<string, CrystalTree>()
  for (const root of nodes.values()) {
    if (root.crystal.enhancerId || !root.children.length) {
      continue
    }

    const tree: CrystalTree = { root, crystals: [] }
    const stack = [root]
    while (stack.length) {
      const node = stack.pop()!
      tree.crystals.push(node.crystal)
      treeById.set(node.crystal.id, tree)
      for (let index = node.children.length - 1; index >= 0; index--) {
        stack.push(node.children[index])
      }
    }
    trees.push(tree)
  }
  return { trees, treeById }
}
