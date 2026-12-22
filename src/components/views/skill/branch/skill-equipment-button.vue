<template>
  <button
    class="enabled:hover:bg-primary-10 inline-flex min-h-11 max-w-full flex-wrap items-center gap-1 rounded-xl border px-2 enabled:cursor-pointer"
    :class="
      selected
        ? 'border-primary-50 bg-primary-10 text-primary-80'
        : 'border-[var(--skill-line,var(--app-gray-20))] bg-[var(--skill-paper,var(--app-white))]'
    "
  >
    <cy-icon v-if="selected" icon="lucide:check" small class="text-inherit" />
    <template v-for="(iconData, idx) in iconDatas" :key="iconData.iid">
      <cy-icon v-if="idx !== 0" icon="lucide:slash" class="text-inherit" small />
      <span class="inline-flex items-center gap-1">
        <template v-for="icon in iconData.icons" :key="icon.iid">
          <cy-icon :icon="icon.icon" class="text-inherit" />
          <span v-if="icon.text" class="text-sm">{{ icon.text }}</span>
        </template>
      </span>
    </template>
  </button>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'
import { EquipmentRestrictions } from '@/lib/Character/Stat'

interface Props {
  equipments: EquipmentRestrictions[]
  selected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selected: false,
})

const { t } = useI18n()

interface IconItem {
  icon?: string
  text?: string
}

const iconDatas = computed(() => {
  return props.equipments.map((equip, idx) => {
    const icons: IconItem[] = []
    const fields = (['main', 'sub', 'body'] as const).filter(key => equip[key] !== null)
    if (fields.length === 0) {
      icons.push({
        icon: 'lucide:layers',
        text: t('skill-query.equipment.none'),
      })
    }
    const operatorIcon = 'lucide:plus'
    fields.forEach((key, fieldIdx) => {
      if (fieldIdx !== 0) {
        icons.push({ icon: operatorIcon })
      } else {
        if (fields.length === 1 && key === 'sub') {
          icons.push({ icon: 'lucide:circle-dot' })
          icons.push({ icon: 'lucide:plus' })
        }
      }
      const iconPath = CharacterEquipment.getImagePath(equip[key]!)
      icons.push({ icon: iconPath })
    })
    return {
      icons: icons.map((icon, iid) => ({ ...icon, iid })),
      iid: idx,
    }
  })
})
</script>
