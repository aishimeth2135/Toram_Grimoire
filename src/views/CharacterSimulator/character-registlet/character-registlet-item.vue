<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { RegistletItem } from '@/lib/Character/RegistletBuild'

import RegistletCaption from '@/components/common/registlet-caption.vue'

import SimulatorChoice from '../common/simulator-choice.vue'
import SimulatorNumberField from '../common/simulator-number-field.vue'

interface Props {
  item: RegistletItem
  detailVisible: boolean
}

defineProps<Props>()

const { t } = useI18n()
</script>

<template>
  <div class="@container border-b border-(--sim-line) py-1 last:border-0">
    <div class="flex flex-wrap gap-x-2" :class="detailVisible ? 'items-start' : 'items-center'">
      <div class="min-w-0 flex-1">
        <SimulatorChoice
          class="w-full"
          align-first-line
          :selected="item.enabled"
          @click="
            // eslint-disable-next-line vue/no-mutating-props
            item.enabled = !item.enabled
          "
        >
          <span class="min-w-0 text-balance">{{ item.base.name }}</span>
        </SimulatorChoice>
        <h4 v-if="detailVisible" class="hidden pl-9 text-sm text-(--sim-muted) @md:block">
          {{ t('character-simulator.registlet-build.detail') }}
        </h4>
      </div>
      <SimulatorNumberField
        v-if="item.enabled"
        v-model:value="
          // eslint-disable-next-line vue/no-mutating-props
          item.level
        "
        :title="t('character-simulator.workbench.level')"
        :range="[0, item.base.maxLevel]"
        class="order-last w-full border-0! pl-9 @md:order-0 @md:w-auto @md:py-0 @md:pl-0"
      />
      <button
        type="button"
        class="sim-action w-11 shrink-0 text-(--sim-muted)!"
        :title="t('global.remove')"
        @click="item.remove()"
      >
        <cy-icon icon="lucide:trash-2" />
      </button>
    </div>
    <RegistletCaption
      v-if="detailVisible"
      :registlet-item="item.base"
      class="pt-1 pr-2 pb-2 pl-9 text-sm"
    />
  </div>
</template>
