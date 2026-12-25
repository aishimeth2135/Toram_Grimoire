import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'

const GlossaryView = () => import('@/views/GlossaryQuery/index.vue')

export default {
  name: AppRouteNames.Glossary,
  path: '/glossary',
  component: ViewWrapper,
  beforeEnter() {
    return initializePage({
      data: [DataStoreIds.Glossary],
      locales: [LocaleViewNamespaces.GlossaryQuery],
    })
  },
  children: [
    {
      name: AppRouteNames.GlossaryQuery,
      path: '',
      component: GlossaryView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.GlossaryQuery],
      },
    },
  ],
} satisfies RouteRecordRaw
