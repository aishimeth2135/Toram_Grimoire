import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import type {
  MessageNotifyAction,
  MessageNotifyOptions,
  NotifyVariant,
} from '@/shared/composables/Notify'

interface NotifyMessage extends MessageNotifyOptions {
  message: string
  undo?: boolean
  failureMessage?: string
}

interface NotifyMessageItem extends NotifyMessage {
  iid: number
  variant: NotifyVariant
  counter: number
  remaining: number
  undoFailed: boolean
}

const durations = { info: 4000, success: 4000, warning: 6000, error: 8000 } satisfies Record<
  NotifyVariant,
  number
>

export const useNotifyStore = defineStore('app-notify', () => {
  const queue = ref<NotifyMessageItem[]>([])
  const messages = computed<NotifyMessageItem[]>(() => queue.value.slice(0, 3))
  let nextId = 0

  const createMessage = (options: NotifyMessage) => {
    const existing =
      options.id === undefined ? undefined : queue.value.find(item => item.id === options.id)
    if (existing) {
      existing.counter += 1
      existing.remaining = Math.min(existing.remaining + 1000, 8000)
      return
    }

    const variant = options.variant ?? 'info'
    nextId += 1
    queue.value.push({
      ...options,
      iid: nextId,
      variant,
      counter: 1,
      remaining: options.actions?.length ? 8000 : durations[variant],
      undoFailed: false,
    })
  }

  const removeMessage = (msg: NotifyMessageItem) => {
    const index = queue.value.findIndex(item => item.iid === msg.iid)
    if (index !== -1) {
      queue.value.splice(index, 1)
      msg.onDismiss?.()
    }
  }

  const runAction = (msg: NotifyMessageItem, action: MessageNotifyAction) => {
    if (!messages.value.includes(msg)) {
      return
    }

    if (action.onClick() === false) {
      if (msg.undo) {
        msg.undoFailed = true
        msg.remaining = durations.warning
      }
      return
    }

    if (action.dismissOnClick !== false) {
      removeMessage(msg)
    }
  }

  const tick = (elapsed: number) => {
    for (const msg of messages.value) {
      if (!msg.persistent) {
        msg.remaining -= elapsed
        if (msg.remaining <= 0) {
          removeMessage(msg)
        }
      }
    }
  }

  return { messages, createMessage, removeMessage, runAction, tick }
})

export type { NotifyMessageItem }
