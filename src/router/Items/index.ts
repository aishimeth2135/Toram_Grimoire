import type { RouteRecordRaw } from 'vue-router'

import { DataStoreIds } from '@/stores/app/datas'
import { LocaleViewNamespaces } from '@/stores/app/locale/enums'

import ViewWrapper from './view-wrapper.vue'

import { AppRouteNames } from '../enums'
import { PAGE_TITLE_KEYS } from '../pageTitles'
import { createCategoryViewInitGuard } from '../utils'

const ItemQueryView = () => import('@/views/Items/ItemQuery/index.vue')
const CrystalQueryView = () => import('@/views/Items/CrystalQuery/index.vue')
const ChromaticTransSimulatorView = () => import('@/views/Items/ChromaticTransSimulator/index.vue')
const TraitQueryView = () => import('@/views/Items/TraitQuery/index.vue')
const ConsumableQueryView = () => import('@/views/Items/ConsumableQuery/index.vue')

const createItemsViewInitGuard = createCategoryViewInitGuard(AppRouteNames.Items)

export default {
  name: AppRouteNames.Items,
  path: '/items',
  component: ViewWrapper,
  children: [
    {
      name: AppRouteNames.ItemQuery,
      path: '',
      component: ItemQueryView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.ItemQuery],
      },
      beforeEnter: createItemsViewInitGuard(
        [LocaleViewNamespaces.ItemQuery],
        DataStoreIds.Stats,
        DataStoreIds.Items
      ),
    },
    {
      name: AppRouteNames.CrystalQuery,
      path: 'crystal',
      component: CrystalQueryView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.CrystalQuery],
      },
      beforeEnter: createItemsViewInitGuard(
        [LocaleViewNamespaces.CrystalQuery],
        DataStoreIds.Stats,
        DataStoreIds.Crystals
      ),
    },
    {
      name: AppRouteNames.ChromaticTransSimulator,
      path: 'chromatic-trans',
      component: ChromaticTransSimulatorView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.ChromaticTransSimulator],
        wideLayout: true,
      },
      beforeEnter: createItemsViewInitGuard([LocaleViewNamespaces.ChromaticTransSimulator]),
    },
    {
      name: AppRouteNames.TraitQuery,
      path: 'trait-query',
      component: TraitQueryView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.TraitQuery],
      },
      beforeEnter: createItemsViewInitGuard(
        [LocaleViewNamespaces.TraitQuery, LocaleViewNamespaces.EquipmentTrait],
        DataStoreIds.Stats,
        DataStoreIds.EquipmentTrait
      ),
    },
    {
      path: 'potion',
      redirect: to => ({ name: AppRouteNames.ConsumableQuery, query: to.query, hash: to.hash }),
    },
    {
      name: AppRouteNames.ConsumableQuery,
      path: 'consumables',
      component: ConsumableQueryView,
      meta: {
        title: PAGE_TITLE_KEYS[AppRouteNames.ConsumableQuery],
      },
      beforeEnter: createItemsViewInitGuard(
        [LocaleViewNamespaces.ConsumableQuery],
        DataStoreIds.Stats,
        DataStoreIds.Consumables
      ),
    },
  ],
} satisfies RouteRecordRaw
