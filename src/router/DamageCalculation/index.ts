import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import { AppRouteNames } from '@/router/enums'
import { PAGE_TITLE_KEYS } from '@/router/pageTitles'

import ViewWrapper from './view-wrapper.vue'

const DamageCalculatiomView = () => import('@/views/DamageCalculation/index.vue')

export default {
  name: AppRouteNames.DamageCalculationBase,
  path: '/damage-calculation',
  component: ViewWrapper,
  beforeEnter() {
    return initializePage({
      data: [DataStoreIds.DamageCalculation],
      locales: [LocaleViewNamespaces.DamageCalculation],
    })
  },
  children: [
    {
      name: AppRouteNames.DamageCalculation,
      path: '',
      component: DamageCalculatiomView,
      meta: {
        wideLayout: true,
        title: PAGE_TITLE_KEYS[AppRouteNames.DamageCalculation],
      },
    },
  ],
} satisfies RouteRecordRaw
