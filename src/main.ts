import { createPinia } from 'pinia'
import { createApp } from 'vue'

import '@/assets/css/component/paper.css'
import '@/assets/css/main.css'

import AppView from './App.vue'

import { initGtag } from './app/initGtag'
import initI18n from './app/initI18n'
import initPackages from './app/initPackages'
import registGlobalComponents from './app/registGlobalComponents'
import registerServiceWorker from './app/registerServiceWorker'
import createAppRouter from './router'
import { checkSkillDataset } from './stores/app/datas/utils/DownloadSkillDataset'
import { useSettingStore } from './stores/app/setting'
import './tailwind.css'

const app = createApp(AppView)

app.use(createPinia())

const router = createAppRouter()
app.use(router)

initGtag(router)

registGlobalComponents(app)
registerServiceWorker()
initPackages()
initI18n(app)
void checkSkillDataset()

useSettingStore().initDocumentElementClassList()

app.mount('#app')
