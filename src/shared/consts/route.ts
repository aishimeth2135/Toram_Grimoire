import { AppRouteNames } from '@/router/enums'
import type { PAGE_TITLE_KEYS } from '@/router/pageTitles'

export interface RouteLinkData {
  icon: string
  pathName: keyof typeof PAGE_TITLE_KEYS
}

interface RouteLinkGroup {
  id: 'main' | 'search' | 'other'
  icon: string
  color: 'fuchsia' | 'emerald' | 'gray'
  links: RouteLinkData[]
}

export const ROUTE_LINK_GROUPS: RouteLinkGroup[] = [
  {
    id: 'main',
    icon: 'lucide:star',
    color: 'fuchsia',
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
    color: 'emerald',
    links: [
      {
        icon: 'lucide:book-open',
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
        icon: 'lucide:blend',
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
    color: 'gray',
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

export const ROUTE_LINK_GROUP_ICON_CLASSES = {
  fuchsia: 'text-fuchsia-30',
  emerald: 'text-emerald-30',
  gray: 'text-gray-30',
} satisfies Record<RouteLinkGroup['color'], string>
