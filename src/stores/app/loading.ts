import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

interface LoadingTask {
  id: number
  text?: string
}

export const useLoadingStore = defineStore('app-loading', () => {
  const tasks = ref<LoadingTask[]>([])
  let nextId = 0

  const active = computed(() => tasks.value.length > 0)
  const loadingText = computed(() => tasks.value.at(-1)?.text)

  const show = (text?: string) => {
    nextId += 1
    const id = nextId
    tasks.value.push({ id, text })
    return () => {
      const index = tasks.value.findIndex(task => task.id === id)
      if (index !== -1) {
        tasks.value.splice(index, 1)
      }
    }
  }

  const hide = () => {
    tasks.value.pop()
  }

  return { active, loadingText, show, hide }
})
