import { type Skill } from '../Skill'
import { type DrawSkillTreeData } from './drawSkillTree'
import { DrawSkillTreeDataTypes } from './enums'

interface Connection {
  point: string
  line: DrawSkillTreeData
}

interface PrerequisitePath {
  lines: Set<DrawSkillTreeData>
  skillIds: Set<number>
}

const pointKey = (pointX: number, pointY: number) => `${pointX},${pointY}`

function findPrerequisiteLines(
  start: string,
  end: string,
  neighbors: Map<string, Connection[]>,
  skillPoints: Set<string>
) {
  const previous = new Map<string, Connection | null>([[start, null]])
  const queue = [start]
  for (const point of queue) {
    if (point === end) {
      break
    }
    for (const neighbor of neighbors.get(point) ?? []) {
      if (
        previous.has(neighbor.point) ||
        (neighbor.point !== end && skillPoints.has(neighbor.point))
      ) {
        continue
      }
      previous.set(neighbor.point, { point, line: neighbor.line })
      queue.push(neighbor.point)
    }
  }

  const lines: DrawSkillTreeData[] = []
  for (
    let connection = previous.get(end);
    connection;
    connection = previous.get(connection.point)
  ) {
    lines.push(connection.line)
  }
  return lines
}

export function getSkillTreePrerequisitePath(
  data: DrawSkillTreeData[],
  currentSkill: Skill | null
): PrerequisitePath {
  const path: PrerequisitePath = { lines: new Set(), skillIds: new Set() }
  if (!currentSkill || currentSkill.previous === -1) {
    return path
  }

  const nodes = new Map<number, { skill: Skill; point: string }>()
  const neighbors = new Map<string, Connection[]>()
  for (const item of data) {
    if (item.type === DrawSkillTreeDataTypes.SkillCircle && item.skill) {
      nodes.set(item.skill.id, { skill: item.skill, point: pointKey(item.cx, item.cy) })
    } else if (item.type === DrawSkillTreeDataTypes.TreeLine) {
      const start = pointKey(item.x1, item.y1)
      const end = pointKey(item.x2, item.y2)
      for (const [from, to] of [
        [start, end],
        [end, start],
      ]) {
        const connections = neighbors.get(from) ?? []
        connections.push({ point: to, line: item })
        neighbors.set(from, connections)
      }
    }
  }

  let node = nodes.get(currentSkill.id)
  if (node?.skill !== currentSkill) {
    return path
  }

  // Follow the drawn segments between each prerequisite and its child, stopping at other skills.
  const skillPoints = new Set(Array.from(nodes.values(), ({ point }) => point))
  path.skillIds.add(currentSkill.id)
  while (node) {
    const parent = nodes.get(node.skill.previous)
    if (!parent || path.skillIds.has(parent.skill.id)) {
      break
    }

    const lines = findPrerequisiteLines(node.point, parent.point, neighbors, skillPoints)
    if (lines.length === 0) {
      break
    }

    lines.forEach(line => path.lines.add(line))
    path.skillIds.add(parent.skill.id)
    node = parent
  }
  return path
}
