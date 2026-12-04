import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'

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
  meta: {
    leftMenuViewButtons: [
      {
        title: 'app.page-title.main-quest-calc',
        icon: 'lucide:book-search',
        pathName: AppRouteNames.MainQuestCalc,
      },
    ],
  },
  children: [
    {
      name: AppRouteNames.MainQuestCalc,
      path: '',
      component: MainQuestCalcView,
      meta: {
        title: 'app.page-title.main-quest-calc',
        wideLayout: true,
      },
    },
  ],
} satisfies RouteRecordRaw
