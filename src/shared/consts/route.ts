import { AppRouteNames } from '@/router/enums'

export interface RouteLinkData {
  name: string
  icon: string
  pathName: AppRouteNames
}

interface RouteLinkGroup {
  id: string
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
        name: 'character-simulator',
        icon: '@potum',
        pathName: AppRouteNames.CharacterSimulator,
      },
      {
        name: 'enchant-doll',
        icon: 'lucide:square-sparkles',
        pathName: AppRouteNames.EnchantDoll,
      },
      {
        name: 'main-quest-calc',
        icon: 'lucide:book-search',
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
        name: 'skill-query',
        icon: 'lucide:book-open',
        pathName: AppRouteNames.SkillQuery,
      },
      {
        name: 'item-query',
        icon: 'lucide:swords',
        pathName: AppRouteNames.ItemQuery,
      },
      {
        name: 'crystal-query',
        icon: 'lucide:box',
        pathName: AppRouteNames.CrystalQuery,
      },
      {
        name: 'consumable-query',
        icon: 'lucide:flask-round',
        pathName: AppRouteNames.ConsumableQuery,
      },
      {
        name: 'registlet-query',
        icon: 'lucide:blend',
        pathName: AppRouteNames.RegistletQuery,
      },
      {
        name: 'trait-query',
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
        name: 'chromatic-trans-simulator',
        icon: 'lucide:palette',
        pathName: AppRouteNames.ChromaticTransSimulator,
      },
      {
        name: 'enchant-simulator',
        icon: 'mdi-cube-scan',
        pathName: AppRouteNames.EnchantSimulator,
      },
      {
        name: 'glossary-query',
        icon: 'lucide:tag',
        pathName: AppRouteNames.GlossaryQuery,
      },
      {
        name: 'damage-calculation',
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
