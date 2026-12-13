import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'

const MainQuestCalcView = () => import('@/views/Quest/main-quest-calc.vue')

export default {
  name: AppRouteNames.Quest,
  path: '/main-quest',
  component: ViewWrapper,
  beforeEnter() {
    return initializePage({
      data: [DataStoreIds.Quest],
      locales: [LocaleViewNamespaces.MainQuestCalc],
    })
  },
  children: [
    {
      name: AppRouteNames.MainQuestCalc,
      path: '',
      component: MainQuestCalcView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.MainQuestCalc],
        wideLayout: true,
      },
    },
  ],
} satisfies RouteRecordRaw
