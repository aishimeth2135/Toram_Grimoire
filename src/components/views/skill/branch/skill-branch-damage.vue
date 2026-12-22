<template>
  <div>
    <SkillBranchLayoutNormal
      :computing="computing"
      :container="container"
      name-icon="lucide:sword"
      :sub-contents="subContents"
      :has-area="hasArea"
      :extra-columns="extraSuffixBranchDatas"
      main-icon="lucide:sword"
      :main-title="mainTitie"
    >
      <SkillDamageFormula :container="container" />
      <template v-if="damageHit">
        <i18n-t
          keypath="skill-query.branch.damage.total-damage-caption"
          tag="div"
          scope="global"
          class="mt-1 text-sm text-(--skill-muted)"
        >
          <template #frequency>
            <SkillBranchPropValue :result="container.result('frequency')" />
          </template>
        </i18n-t>
        <button
          v-if="hitCount > 0"
          class="skill-action mt-1 text-sm"
          :class="{ active: hitDamageVisible }"
          @click="hitDamageVisible = !hitDamageVisible"
        >
          {{ t('skill-query.branch.damage.view-hit-damage') }}
          <cy-icon :icon="hitDamageVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'" small />
        </button>
        <div
          v-if="hitDamageVisible"
          class="mt-2 divide-y divide-(--skill-line) rounded-xl bg-(--skill-tint) px-2"
        >
          <div v-for="(hitContainer, index) in hitContainers" :key="index" class="py-2">
            <div class="text-sm text-(--skill-muted)">
              {{ t('skill-query.branch.damage.hit-damage-label', { hit: index + 1 }) }}
            </div>
            <SkillDamageFormula :container="hitContainer" hide-base-caption />
          </div>
        </div>
      </template>
      <template #sub-content(frequency)>
        <i18n-t keypath="skill-query.branch.damage.frequency-caption" tag="span" scope="global">
          <template #frequency>
            <SkillBranchPropValue :result="container.result('frequency')" />
          </template>
        </i18n-t>
      </template>
      <template #sub-content(duration|cycle)>
        <i18n-t
          keypath="skill-query.branch.damage.duration-caption-with-cycle"
          tag="span"
          scope="global"
        >
          <template #duration>
            <SkillBranchPropValue :result="container.result('duration')" />
          </template>
          <template #cycle>
            <SkillBranchPropValue :result="container.result('cycle')" />
          </template>
        </i18n-t>
      </template>
      <template #extra-columns-start>
        <SkillBranchExtraColumn
          v-if="container.has('dual_element')"
          icon="lucide:circle"
          :title="t('skill-query.branch.global-suffix.extra.condition-default-value')"
        >
          <div class="flex flex-wrap items-center py-0.5">
            <GlossaryTagPopover class="mr-2" :name="t('skill-query.branch.dual-element-title')" />
            <div class="text-violet-70">
              {{ container.get('dual_element') }}
            </div>
          </div>
        </SkillBranchExtraColumn>
        <SkillBranchExtraColumn
          v-for="sufContainer in dualElementSuffixBranchItems"
          :key="sufContainer.instanceId"
          icon="lucide:check"
          :title="sufContainer.get('condition')"
        >
          <div class="flex flex-wrap items-center py-0.5">
            <GlossaryTagPopover class="mr-2" :name="t('skill-query.branch.dual-element-title')" />
            <div class="text-violet-70">
              {{ sufContainer.get('dual_element') }}
            </div>
          </div>
        </SkillBranchExtraColumn>
        <SkillBranchExtraColumn
          v-if="container.get('ailment_name')"
          icon="lucide:sparkles"
          :title="t('skill-query.branch.ailment-title')"
        >
          <i18n-t keypath="skill-query.branch.damage.ailment-caption" tag="span" scope="global">
            <template #chance>
              <SkillBranchPropValue :result="container.result('ailment_chance')" />
            </template>
            <template #name>
              <GlossaryTagPopover :name="container.get('ailment_name')" />
            </template>
          </i18n-t>
        </SkillBranchExtraColumn>
        <SkillBranchExtraColumn
          v-for="sufContainer in ailmentSuffixBranchItems"
          :key="sufContainer.instanceId"
          icon="lucide:sparkles"
          :title="sufContainer.get('condition')"
        >
          <i18n-t keypath="skill-query.branch.damage.ailment-caption" tag="span" scope="global">
            <template #chance>
              <SkillBranchPropValue :result="sufContainer.result('ailment_chance')" />
            </template>
            <template #name>
              <GlossaryTagPopover :name="sufContainer.get('ailment_name')" />
            </template>
          </i18n-t>
        </SkillBranchExtraColumn>
      </template>
    </SkillBranchLayoutNormal>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { toInt } from '@/shared/utils/number'

import { getDamageHit, parseSkillSelfBuffs } from '@/lib/Skill/Properties'
import { SkillBranchNames } from '@/lib/Skill/Skill'
import { SkillBranchItem, SkillComputingContainer } from '@/lib/Skill/SkillComputing'
import { DamageHandler, type DisplayDataContainer } from '@/lib/Skill/SkillDisplay'
import { ExtraHandler } from '@/lib/Skill/SkillDisplay'

import GlossaryTagPopover from '@/components/views/glossary/glossary-tag-popover.vue'

import SkillBranchExtraColumn from './layouts/skill-branch-extra-column.vue'
import SkillBranchLayoutNormal from './layouts/skill-branch-layout-normal.vue'
import SkillBranchPropValue from './layouts/skill-branch-prop-value.vue'
import SkillDamageFormula from './layouts/skill-damage-formula.vue'

import { type NormalLayoutSubContent } from './layouts/setup'
import { type ExtraSuffixBranchData } from './setup'

const ELEMENT_ICON_MAPPING: Record<string, string> = {
  neutral: 'lucide:circle',
  fire: 'lucide:flame',
  water: 'lucide:droplet',
  earth: 'lucide:box',
  wind: 'lucide:wind',
  light: 'lucide:sun',
  dark: 'lucide:moon',
}

interface Props {
  computing: SkillComputingContainer
  branchItem: SkillBranchItem
}

const { t } = useI18n()

const props = defineProps<Props>()
const { branchItem } = toRefs(props)

const container = computed(() => DamageHandler(props.computing, branchItem.value))
const damageHit = computed(() => getDamageHit(branchItem.value))
const hitDamageVisible = ref(false)
const hitCount = computed(() => {
  const frequency = Number(container.value.getValue('frequency'))
  return Number.isSafeInteger(frequency) && frequency > 0 ? frequency : 0
})
const hitContainers = computed<DisplayDataContainer<SkillBranchItem>[]>(() =>
  Array.from({ length: hitCount.value }, (_unused, index) =>
    DamageHandler(props.computing, branchItem.value, index + 1)
  )
)

const mainTitie = computed(() => {
  let res = container.value.get('damage_type')
  if (container.value.get('type')) {
    res = container.value.get('type') + ' ' + res
  }
  return res
})

const getElementIcon = (value: string) => {
  return ELEMENT_ICON_MAPPING[value] || 'lucide:circle'
}

const getBoolIcon = (value: string): string => {
  const mapping = {
    '1': 'lucide:circle-check',
    '0': 'lucide:circle-x',
    'none': 'lucide:circle-question-mark',
  } as Record<string, string>
  return mapping[value]
}
const getBoolColorType = (value: string) => {
  const mapping = {
    '1': 'cyan',
    '0': 'gray',
    'none': 'normal',
  } as Record<string, NormalLayoutSubContent['type']>
  return mapping[value]
}

const subContents = computed(() => {
  const result: NormalLayoutSubContent[] = []
  result.push(
    {
      key: 'title',
      icon: 'lucide:gamepad-2',
      type: 'primary',
    },
    {
      key: 'element',
      icon: getElementIcon(branchItem.value.prop('element')),
    },
    {
      key: 'is_place',
      icon: 'lucide:circle',
    },
    {
      key: 'range_damage',
      icon: getBoolIcon(branchItem.value.prop('range_damage')),
      type: getBoolColorType(branchItem.value.prop('range_damage')),
    },
    {
      key: 'unsheathe_damage',
      icon: getBoolIcon(branchItem.value.prop('unsheathe_damage')),
      type: getBoolColorType(branchItem.value.prop('unsheathe_damage')),
    },
    {
      key: 'combo_rate',
      icon: 'lucide:circle-x',
      type: getBoolColorType(branchItem.value.prop('combo_rate')),
    },
    {
      key: '@proration/damage',
      icon: 'lucide:circle-exclamation-point',
      title: container.value.title('@proration/damage'),
      value: container.value.result('@proration/damage') ?? undefined,
    },
    {
      key: '@proration/proration',
      icon: 'lucide:circle-exclamation-point',
      title: container.value.title('@proration/proration'),
      value: container.value.result('@proration/proration') ?? undefined,
    }
  )
  if (branchItem.value.prop('title') !== 'each' && !damageHit.value) {
    result.push({
      key: 'frequency',
      icon: 'lucide:repeat',
      custom: true,
    })
  }
  if (container.value.getValue('duration') !== '0' && container.value.getValue('cycle') !== '0') {
    result.push({
      key: 'duration|cycle',
      icon: 'lucide:timer',
      custom: true,
    })
  }
  if (container.value.has('frequency') && (toInt(container.value.getValue('frequency')) ?? 0) > 1) {
    result.push(
      {
        key: 'judgment',
        icon: 'lucide:list-tree',
      },
      {
        key: 'frequency_judgment',
        icon: 'lucide:list-tree',
      }
    )
  }
  return result
})

const extraSuffixBranchDatas = computed(() => {
  return branchItem.value.suffixBranches
    .filter(suffix => {
      if (
        !suffix.isA(SkillBranchNames.Extra) ||
        suffix.hasProp('dual_element') ||
        suffix.hasProp('ailment_name')
      ) {
        return false
      }
      return suffix.hasProp('self_buffs') || suffix.hasProp('caption') || suffix.stats.length > 0
    })
    .filter(suffix => !suffix.propBoolean('hidden'))
    .map((suffix, idx) => {
      const dataContainer = ExtraHandler(props.computing, suffix)
      const baseData: ExtraSuffixBranchData = {
        id: idx.toString(),
        icon: 'lucide:check',
        title: dataContainer.get('condition'),
        result: null,
        selfBuffResults: parseSkillSelfBuffs(suffix.prop('self_buffs')).flatMap(buff => {
          const result = dataContainer.result(`self_buffs/${buff}`)
          return result ? [result] : []
        }),
      }
      if (dataContainer.get('target')) {
        baseData.titleProps = [dataContainer.get('target')]
      }
      baseData.result = dataContainer.result('caption')
      baseData.statContainers = dataContainer.statContainers
      return baseData
    })
})

const dualElementSuffixBranchItems = computed(() => {
  return branchItem.value.suffixBranches
    .filter(suffix => {
      return suffix.hasProp('dual_element')
    })
    .map(suffix => ExtraHandler(props.computing, suffix))
})

const ailmentSuffixBranchItems = computed(() => {
  return branchItem.value.suffixBranches
    .filter(suffix => {
      return suffix.hasProp('ailment_name')
    })
    .map(suffix => ExtraHandler(props.computing, suffix))
})

const hasArea = computed(() => container.value.getOrigin('type') === 'AOE')
</script>
