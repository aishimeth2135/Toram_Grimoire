import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

interface ConfirmItemParam {
  title?: string
  message: string
  icon?: string
  variant?: 'default' | 'danger'
  confirmText?: string
  confirm?: () => void
  cancel?: () => void
}

interface ConfirmItem extends ConfirmItemParam {
  id: number
  resolve: (confirmed: boolean) => void
}

export const useConfirmStore = defineStore('app-confirm', () => {
  const items = ref<ConfirmItem[]>([])
  const current = computed<ConfirmItem | undefined>(() => items.value[0])
  let nextId = 0

  const confirm = (item: string | ConfirmItemParam) => {
    const params = typeof item === 'string' ? { message: item } : item
    return new Promise<boolean>(resolve => {
      nextId += 1
      items.value.push({ ...params, id: nextId, resolve })
    })
  }

  const settle = (confirmed: boolean) => {
    const item = items.value.shift()
    if (!item) {
      return
    }

    try {
      if (confirmed) {
        item.confirm?.()
      } else {
        item.cancel?.()
      }
    } finally {
      item.resolve(confirmed)
    }
  }

  return { current, confirm, settle }
})

export type { ConfirmItem, ConfirmItemParam }
