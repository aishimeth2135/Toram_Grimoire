<template>
  <div class="rounded-[14px] border border-(--skill-line) bg-(--skill-paper) px-3">
    <div class="flex items-start gap-2 py-3 sm:gap-3">
      <IconCircle icon="game-icons:beveled-star" :color="enabled ? 'emerald' : 'primary'" />
      <div class="min-w-0 flex-1">
        <div class="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
          <span>{{ item.name }}</span>
          <span class="text-sm text-(--skill-muted)">{{ t('common.Registlet.title') }}</span>
          <cy-button-toggle
            v-if="registletItemState.setEnabled"
            v-model:selected="enabled"
            class="ml-auto min-h-11"
          />
          <span
            v-else-if="!enabled"
            class="inline-flex items-center gap-1 text-sm text-(--skill-muted)"
          >
            <cy-icon icon="lucide:circle-minus" small class="text-inherit" />
            {{ t('skill-query.registlet-disabled') }}
          </span>
          <cy-icon v-else icon="lucide:check" class="text-(--skill-positive)" />
        </div>
        <div class="mt-1 flex flex-wrap items-center gap-y-1">
          <template v-for="row in item.rows" :key="row.type + row.value">
            <RegistletCaptionValue
              v-if="row.type === 'caption'"
              :text="row.value"
              :handle-value="handleValue"
            />
            <div v-else-if="row.type === 'remark'" class="text-sm text-(--skill-muted)">
              {{ row.value }}
            </div>
          </template>
        </div>
      </div>
    </div>
    <cy-transition>
      <div
        v-show="enabled"
        class="flex max-w-sm flex-wrap items-center gap-2 border-t border-(--skill-line) py-2"
      >
        <div class="min-w-0 flex-1 basis-24">
          <div>{{ t('skill-query.registlet-level') }}</div>
          <div class="text-sm text-(--skill-muted)">
            {{ t('skill-query.registlet-max-level-title') }} {{ item.maxLevel }}
          </div>
        </div>
        <cy-input-counter
          v-if="registletItemState.setLevel"
          v-model:value="level"
          class="skill-counter"
          inline
          :range="[0, item.maxLevel]"
        />
        <span v-else class="text-lg">{{ level }}</span>
      </div>
    </cy-transition>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import RegistletCaptionValue from '@/components/common/registlet-caption-value.vue'

import IconCircle from './skill-branch-layout-icon-circle.vue'

import type { SkillRegistletItemState } from '../../injection-keys'

interface Props {
  registletItemState: SkillRegistletItemState
}

const props = defineProps<Props>()

const item = computed(() => props.registletItemState.item)
const level = computed<number>({
  get: () => props.registletItemState.level,
  set: value => props.registletItemState.setLevel?.(value),
})
const enabled = computed<boolean>({
  get: () => props.registletItemState.enabled,
  set: value => props.registletItemState.setEnabled?.(value),
})

const { t } = useI18n()

const handleValue = (str: string) =>
  str.replace(/Lv/g, t('skill-query.registlet-level-abbreviation'))
</script>
