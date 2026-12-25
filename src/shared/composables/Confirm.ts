import { useConfirmStore } from '@/stores/app/confirm'

export function useConfirm() {
  return { confirm: useConfirmStore().confirm }
}
