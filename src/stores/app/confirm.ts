import { defineStore } from 'pinia'
import { readonly, ref } from 'vue'

interface ConfirmItemParam {
  message: string
  icon?: string
  confirm?: () => void
  cancel?: () => void
}

interface ConfirmItem extends ConfirmItemParam {}

export const useConfirmStore = defineStore('app-confirm', () => {
  const items = ref<ConfirmItem[]>([])

  const appendItem = (item: ConfirmItemParam) => {
    item.icon = item.icon || 'lucide:circle-question-mark'
    items.value.push(item as ConfirmItem)
  }

  const nextItem = () => {
    items.value.shift()
  }

  return {
    confirmItems: readonly(items),
    appendItem,
    nextItem,
  }
})

export type { ConfirmItem, ConfirmItemParam }
