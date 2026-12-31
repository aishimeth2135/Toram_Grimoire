import type { RouteRecordRaw } from 'vue-router'

import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import { initializePage } from '@/shared/services/ViewInit'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'

// Direct links only during the preview. Keep this out of ROUTE_LINK_GROUPS.
export default {
  path: '/item-price',
  name: AppRouteNames.ItemPrice,
  component: () => import('@/views/ItemPrice/index.vue'),
  beforeEnter: () => initializePage({ locales: [LocaleViewNamespaces.ItemPrice] }),
  meta: {
    title: PAGE_TITLE_KEYS[AppRouteNames.ItemPrice],
    wideLayout: true,
    metaTags: [{ name: 'robots', content: 'noindex, nofollow' }],
  },
} satisfies RouteRecordRaw
