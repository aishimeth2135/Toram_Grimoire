import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'

const BookPreview = () => import('@/views/Book/book-preview.vue')
const BookMain = () => import('@/views/Book/book-main.vue')

export default {
  name: AppRouteNames.Book,
  path: '/book',
  component: ViewWrapper,
  beforeEnter() {
    void initializePage({
      data: [DataStoreIds.Stats, DataStoreIds.Items],
      mode: 'silent',
    })
    return initializePage({ locales: [LocaleViewNamespaces.BookTemplate] })
  },
  children: [
    {
      name: AppRouteNames.BookView,
      path: '',
      component: BookMain,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.BookView],
      },
    },
    {
      name: AppRouteNames.BookPreview,
      path: 'preview',
      component: BookPreview,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.BookPreview],
        twoColumnsLayout: true,
      },
    },
  ],
} satisfies RouteRecordRaw
