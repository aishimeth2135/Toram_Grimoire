import { CharacterSimulatorRouteNames } from '@/router/Character/enums'
import { AppRouteNames } from '@/router/enums'

export interface RouteLinkData {
  name: string
  icon: string
  pathName: string
}

export const ROUTE_LINK_DATAS: RouteLinkData[] = [
  {
    name: 'consumable-query',
    icon: 'lucide:flask-round',
    pathName: AppRouteNames.ConsumableQuery,
  },
  {
    name: 'chromatic-trans-simulator',
    icon: 'lucide:palette',
    pathName: AppRouteNames.ChromaticTransSimulator,
  },
  {
    name: 'skill-query',
    icon: 'lucide:book-open',
    pathName: AppRouteNames.SkillQuery,
  },
  {
    name: 'character-simulator',
    icon: '@potum',
    pathName: AppRouteNames.CharacterSimulator,
  },
  {
    name: 'skill-simulator',
    icon: 'lucide:layers',
    pathName: CharacterSimulatorRouteNames.Skill,
  },
  {
    name: 'enchant-simulator',
    icon: 'mdi-cube-scan',
    pathName: AppRouteNames.EnchantSimulator,
  },
  {
    name: 'enchant-doll',
    icon: 'lucide:square-sparkles',
    pathName: AppRouteNames.EnchantDoll,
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
    name: 'damage-calculation',
    icon: 'lucide:sword',
    pathName: AppRouteNames.DamageCalculation,
  },
  {
    name: 'trait-query',
    icon: 'lucide:pentagon',
    pathName: AppRouteNames.TraitQuery,
  },
  {
    name: 'registlet-query',
    icon: 'lucide:blend',
    pathName: AppRouteNames.RegistletQuery,
  },
  {
    name: 'glossary-query',
    icon: 'lucide:tag',
    pathName: AppRouteNames.GlossaryQuery,
  },
  {
    name: 'main-quest-calc',
    icon: 'lucide:book-search',
    pathName: AppRouteNames.MainQuestCalc,
  },
]
