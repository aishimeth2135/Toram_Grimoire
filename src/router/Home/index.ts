import type { RouteRecordRaw } from 'vue-router'

import { initializePage } from '@/shared/services/ViewInit'

import HomeView from '@/views/Home/Home/index.vue'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'

const AboutView = () => import('@/views/Home/About/index.vue')

export default {
  name: AppRouteNames.Base,
  path: '/',
  component: ViewWrapper,
  beforeEnter() {
    return initializePage()
  },
  children: [
    {
      name: AppRouteNames.Home,
      path: '',
      component: HomeView,
    },
    {
      name: AppRouteNames.About,
      path: 'about',
      component: AboutView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.About],
      },
    },
  ],
} satisfies RouteRecordRaw
