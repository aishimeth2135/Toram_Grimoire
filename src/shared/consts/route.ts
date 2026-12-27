import { AppRouteNames } from '@/router/enums'
import type { PAGE_TITLE_KEYS } from '@/router/pageTitles'

export interface RouteLinkData {
  icon: string
  pathName: keyof typeof PAGE_TITLE_KEYS
}

interface RouteLinkGroup {
  id: 'main' | 'search' | 'other'
  icon: string
  links: RouteLinkData[]
}

export const SKILL_ICON = 'lucide:book-open'

export const REGISTLET_ICON = 'lucide:blend'

export const ROUTE_LINK_GROUPS: RouteLinkGroup[] = [
  {
    id: 'main',
    icon: 'lucide:star',
    links: [
      {
        icon: '@potum',
        pathName: AppRouteNames.CharacterSimulator,
      },
      {
        icon: 'lucide:sparkles',
        pathName: AppRouteNames.EnchantDoll,
      },
      {
        icon: 'lucide:scroll-text',
        pathName: AppRouteNames.MainQuestCalc,
      },
    ],
  },
  {
    id: 'search',
    icon: 'lucide:search',
    links: [
      {
        icon: SKILL_ICON,
        pathName: AppRouteNames.SkillQuery,
      },
      {
        icon: 'lucide:swords',
        pathName: AppRouteNames.ItemQuery,
      },
      {
        icon: 'lucide:box',
        pathName: AppRouteNames.CrystalQuery,
      },
      {
        icon: 'lucide:flask-round',
        pathName: AppRouteNames.ConsumableQuery,
      },
      {
        icon: REGISTLET_ICON,
        pathName: AppRouteNames.RegistletQuery,
      },
      {
        icon: 'lucide:pentagon',
        pathName: AppRouteNames.TraitQuery,
      },
    ],
  },
  {
    id: 'other',
    icon: 'lucide:ellipsis',
    links: [
      {
        icon: 'lucide:palette',
        pathName: AppRouteNames.ChromaticTransSimulator,
      },
      {
        icon: 'lucide:square-sparkles',
        pathName: AppRouteNames.EnchantSimulator,
      },
      {
        icon: 'lucide:tags',
        pathName: AppRouteNames.GlossaryQuery,
      },
      {
        icon: 'lucide:sword',
        pathName: AppRouteNames.DamageCalculation,
      },
    ],
  },
]
