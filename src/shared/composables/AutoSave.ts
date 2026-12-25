import { onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { CommonLogger } from '@/shared/services/Logger'

import { useNotify } from './Notify'

type AutoSaveOptions = {
  readonly save: () => void
  readonly loadFirst: () => void
}

export function useAutoSave({ save, loadFirst }: AutoSaveOptions): void {
  const { t } = useI18n()
  const notify = useNotify()

  try {
    loadFirst()
  } catch (_error) {
    notify.error(t('common.auto-save.load-unknown-error-tips'), {
      id: 'common.auto-save.load-unknown-error-tips',
      persistent: true,
    })
    return
  }
  const saveHandler = () => {
    try {
      save()
    } catch (error) {
      notify.error(t('common.auto-save.save-unknown-error-tips'), {
        id: 'common.auto-save.save-unknown-error-tips',
        persistent: true,
      })
      CommonLogger.warn('saveHandler', 'Unexpected error.', error)
    }
  }
  const beforeunload = () => saveHandler()
  const visibilitychange = () => document.visibilityState === 'hidden' && saveHandler()
  window.addEventListener('beforeunload', beforeunload)
  document.addEventListener('visibilitychange', visibilitychange)
  onUnmounted(() => {
    window.removeEventListener('beforeunload', beforeunload)
    document.removeEventListener('visibilitychange', visibilitychange)
    saveHandler()
  })
}
