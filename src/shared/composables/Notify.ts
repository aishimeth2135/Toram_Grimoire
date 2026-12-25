import { useLoadingStore } from '@/stores/app/loading'
import { useNotifyStore } from '@/stores/app/notify'

type NotifyVariant = 'info' | 'success' | 'warning' | 'error'

interface MessageNotifyAction {
  label: string
  onClick: () => boolean | void
  dismissOnClick?: boolean
}

interface MessageNotifyOptions {
  icon?: string
  id?: string
  variant?: NotifyVariant
  persistent?: boolean
  actions?: MessageNotifyAction[]
  onDismiss?: () => void
}

interface MessageNotifyUndoOptions extends Omit<MessageNotifyOptions, 'actions'> {
  label: string
  onUndo: () => boolean | void
  failureMessage?: string
}

function notify(message: string, options: MessageNotifyOptions = {}): void {
  useNotifyStore().createMessage({ message, ...options })
}

notify.success = (message: string, options?: MessageNotifyOptions) =>
  notify(message, { ...options, variant: 'success' })

notify.warning = (message: string, options?: MessageNotifyOptions) =>
  notify(message, { ...options, variant: 'warning' })

notify.error = (message: string, options?: MessageNotifyOptions) =>
  notify(message, { ...options, variant: 'error' })

notify.undo = (message: string, options: MessageNotifyUndoOptions): void => {
  const { label, onUndo, failureMessage, ...notifyOptions } = options
  useNotifyStore().createMessage({
    message,
    variant: 'success',
    ...notifyOptions,
    actions: [{ label, onClick: onUndo }],
    undo: true,
    failureMessage,
  })
}

export function useNotify() {
  return notify
}

export function useLoading() {
  const { show, hide } = useLoadingStore()
  return { show, hide }
}

export type { MessageNotifyAction, MessageNotifyOptions, MessageNotifyUndoOptions, NotifyVariant }
