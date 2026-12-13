import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'

const RegistletQueryView = () => import('@/views/Registlet/RegistletQuery/index.vue')

export default {
  name: AppRouteNames.Registlet,
  path: '/registlet',
  component: ViewWrapper,
  beforeEnter() {
    return initializePage({
      data: [DataStoreIds.Stats, DataStoreIds.Skill, DataStoreIds.Registlet, DataStoreIds.Glossary],
      locales: [LocaleViewNamespaces.RegistletQuery],
    })
  },
  children: [
    {
      name: AppRouteNames.RegistletQuery,
      path: '',
      component: RegistletQueryView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.RegistletQuery],
      },
    },
  ],
} satisfies RouteRecordRaw
