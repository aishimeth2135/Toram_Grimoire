import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'

const EnchantSimulatorView = () => import('@/views/Enchant/EnchantSimulator/index.vue')
const EnchantDollView = () => import('@/views/Enchant/EnchantDoll/index.vue')

export default {
  name: AppRouteNames.Enchant,
  path: '/enchant',
  component: ViewWrapper,
  beforeEnter() {
    return initializePage({
      data: [DataStoreIds.Stats, DataStoreIds.Enchant],
      locales: [LocaleViewNamespaces.EnchantSimulator, LocaleViewNamespaces.EnchantDoll],
    })
  },
  children: [
    {
      name: AppRouteNames.EnchantSimulator,
      path: '',
      component: EnchantSimulatorView,
      meta: {
        wideLayout: true,
        title: PAGE_TITLE_KEYS[AppRouteNames.EnchantSimulator],
      },
    },
    {
      name: AppRouteNames.EnchantDoll,
      path: 'doll',
      component: EnchantDollView,
      meta: {
        wideLayout: true,
        title: PAGE_TITLE_KEYS[AppRouteNames.EnchantDoll],
      },
    },
  ],
} satisfies RouteRecordRaw
