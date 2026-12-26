<template>
  <svg
    class="app--draw-skill-tree select-none"
    xmlns="http://www.w3.org/2000/svg"
    xmlns:xlink="http://www.w3.org/1999/xlink"
    :width="diagramWidth"
    :height="drawTreeData.height + labelTopPadding"
    :viewBox="`${trimLeft} ${-labelTopPadding} ${diagramWidth} ${drawTreeData.height + labelTopPadding}`"
  >
    <defs>
      <pattern
        v-for="data in skillIconPatternData"
        :id="data.id"
        :key="data.id"
        :width="data.width"
        :height="data.height"
      >
        <template v-for="el in data.elements">
          <circle
            v-if="el.type === 'circle'"
            :key="`${el.type}x${el.cx}y${el.cy}`"
            :cx="el.cx"
            :cy="el.cy"
            :r="el.r"
            :class="el.class"
          />
          <image
            v-else-if="el.type === 'image'"
            :key="`${el.type}x${el.x}y${el.y}`"
            :xlink:href="el.path"
            :x="el.x"
            :y="el.y"
            :width="el.width"
            :height="el.height"
          />
        </template>
      </pattern>
    </defs>
    <line
      v-for="data in drawLines"
      :key="`line-${data.x1},${data.y1}-${data.x2},${data.y2}`"
      :x1="data.x1"
      :y1="data.y1"
      :x2="data.x2"
      :y2="data.y2"
      :class="{ 'prerequisite-line': prerequisitePath.lines.has(data) }"
    />
    <template v-for="data in drawOtherDatas">
      <circle
        v-if="data.type === DrawSkillTreeDataTypes.TreeDot"
        :key="`dot-${data.type}x${data.cx}y${data.cy}`"
        :cx="data.cx"
        :cy="data.cy"
        :r="data.r"
        :class="data.class"
      />
      <text
        v-else-if="
          data.type === DrawSkillTreeDataTypes.SkillLevelText ||
          data.type === DrawSkillTreeDataTypes.StarGemLevelText
        "
        :key="`level-text-${data.type}x${data.x}y${data.y}`"
        :x="data.x"
        :y="data.y"
        :class="data.class"
      >
        {{ data.innerText }}
      </text>
    </template>
    <g
      v-for="{ data, skill, label } in skillNodes"
      :key="skill.id"
      :class="{
        selected: skill === currentSkill,
        prerequisite: prerequisitePath.skillIds.has(skill.id),
      }"
    >
      <circle
        :cx="data.cx"
        :cy="data.cy"
        :r="data.r"
        :class="data.class"
        :style="data.style"
        @click="emit('skill-click', skill)"
      >
        <title v-if="label">{{ label.innerText }}</title>
      </circle>
      <foreignObject
        v-if="label"
        :x="label.x - labelWidth / 2"
        :y="label.y + 2 - labelHeight"
        :width="labelWidth"
        :height="labelHeight"
        class="skill-label pointer-events-none"
      >
        <div class="flex size-full items-end justify-center">
          <span
            class="skill-name text-primary-strong pointer-events-auto line-clamp-2 max-w-full rounded-sm bg-white/85 px-1 text-center text-sm/tight wrap-anywhere"
            :title="label.innerText"
            :class="{ 'cursor-pointer': selectByName }"
            @click="selectByName && emit('skill-click', skill)"
          >
            {{ label.innerText }}
          </span>
        </div>
      </foreignObject>
    </g>
  </svg>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import CY from '@/shared/utils/Cyteria'

import { Skill, SkillTree } from '@/lib/Skill/Skill'
import {
  type DrawSkillTreeData,
  DrawSkillTreeDataTypes,
  GetDrawSetting,
  type GetSkillLevelHandler,
  type SetSkillButtonExtraDataHandle,
  computeDrawSkillTreeData,
  createDrawSkillTreeDefs,
  getSkillIconPatternData,
  getSkillTreePrerequisitePath,
} from '@/lib/Skill/drawSkillTree'

interface Props {
  skillTree: SkillTree
  setSkillButtonExtraData?: SetSkillButtonExtraDataHandle
  getSkillLevel?: GetSkillLevelHandler
  currentSkill?: Skill | null
  selectByName?: boolean
}

interface Emits {
  (evt: 'skill-click', skill: Skill): void
}

interface SkillNode {
  data: DrawSkillTreeData
  skill: Skill
  label?: DrawSkillTreeData
}

const props = withDefaults(defineProps<Props>(), {
  setSkillButtonExtraData: undefined,
  getSkillLevel: undefined,
  currentSkill: null,
  selectByName: false,
})

const emit = defineEmits<Emits>()

if (!document.getElementById('app--draw-skill-tree-defs')) {
  const svg = CY.svg.create()
  svg.append(createDrawSkillTreeDefs())
  document.body.append(svg)
}

const { gridWidth, svgPaddingX, textMargin } = GetDrawSetting()
const labelWidth = gridWidth * 2 - 4
const labelHeight = 36
const labelTopPadding = 16
const labelSidePadding = 4

const trimRight = svgPaddingX - (labelWidth - gridWidth) / 2 - labelSidePadding
const trimLeft = trimRight + textMargin

const drawTreeData = computed(() => {
  return computeDrawSkillTreeData(props.skillTree, {
    setSkillButtonExtraData: props.setSkillButtonExtraData,
    getSkillLevel: props.getSkillLevel,
  })
})

const diagramWidth = computed(() => drawTreeData.value.width - trimLeft - trimRight)

const skillIconPatternData = computed(() => getSkillIconPatternData(props.skillTree))

const prerequisitePath = computed(() =>
  getSkillTreePrerequisitePath(drawTreeData.value.data, props.currentSkill)
)

const drawLines = computed<DrawSkillTreeData[]>(() => {
  const highlighted = prerequisitePath.value.lines
  return drawTreeData.value.data
    .filter(item => item.type === DrawSkillTreeDataTypes.TreeLine && !highlighted.has(item))
    .concat([...highlighted])
})

const skillNodes = computed<SkillNode[]>(() => {
  const nodes: SkillNode[] = []
  const labels = new Map<number, DrawSkillTreeData>()
  for (const data of drawTreeData.value.data) {
    if (data.type === DrawSkillTreeDataTypes.SkillCircle && data.skill) {
      nodes.push({ data, skill: data.skill })
    } else if (data.type === DrawSkillTreeDataTypes.SkillName && data.skill) {
      labels.set(data.skill.id, data)
    }
  }

  for (const node of nodes) {
    node.label = labels.get(node.skill.id)
  }
  return nodes
})

const drawOtherDatas = computed<DrawSkillTreeData[]>(() =>
  drawTreeData.value.data.filter(
    item =>
      item.type === DrawSkillTreeDataTypes.TreeDot ||
      item.type === DrawSkillTreeDataTypes.SkillLevelText ||
      item.type === DrawSkillTreeDataTypes.StarGemLevelText
  )
)
</script>

<style scoped>
.app--draw-skill-tree {
  & > line {
    stroke: var(--app-primary-30);
    stroke-width: 2px;
  }

  & > line.prerequisite-line {
    stroke: var(--app-primary-50);
    stroke-width: 3px;
  }

  & > circle.dot {
    fill: var(--app-primary-30);
  }

  & .skill-circle {
    transition:
      stroke 150ms,
      stroke-width 150ms;
    cursor: pointer;
    fill: var(--app-white);
    stroke: var(--app-primary-30);
    stroke-width: 2px;

    &:hover:not(.disabled, .lock),
    &.cur {
      stroke: var(--app-primary-60);
      stroke-width: 3px;
    }

    &.disabled {
      stroke: var(--app-gray-30);
    }

    &.lock {
      fill: url(#skill-icon-lock);
      stroke: var(--app-primary-30);
    }
  }

  & .prerequisite .skill-circle {
    stroke: var(--app-primary-50);
  }

  & .selected .skill-circle {
    stroke: var(--app-primary-70);
    stroke-width: 3px;
  }

  & .skill-circle:hover:not(.disabled, .lock) + .skill-label .skill-name,
  & .skill-name:hover,
  & .selected .skill-name {
    background-color: var(--app-primary-10);
    color: var(--app-primary-90);

    @supports (color: color-mix(in srgb, red, blue)) {
      background-color: color-mix(in srgb, var(--app-primary-10) 92%, transparent);
    }
  }

  & .skill-icon-pattern-bg {
    fill: url(#skill-icon-bg);
    stroke-width: 0;
  }

  & > circle.skill-level-circle {
    fill: #ff5fb7;
    stroke: none;

    &.is-zero {
      fill: #f7a8d3;
    }
  }

  & > text.skill-level-text {
    fill: var(--app-primary-60);
    stroke-width: 0;
    dominant-baseline: middle;
    text-anchor: middle;
  }
  & > circle.star-gem-level-circle {
    fill: #2196f3;
    stroke: none;
  }
  & > circle.star-gem-level-circle.is-zero {
    fill: #9acbf3;
  }
  & > text.star-gem-level-text {
    fill: var(--app-blue-60);
    stroke-width: 0;
    dominant-baseline: middle;
    text-anchor: middle;
  }
}
</style>
