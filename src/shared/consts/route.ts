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
    icon: 'hugeicons:potion',
    pathName: AppRouteNames.ConsumableQuery,
  },
  {
    name: 'chromatic-trans-simulator',
    icon: 'ic-outline-palette',
    pathName: AppRouteNames.ChromaticTransSimulator,
  },
  {
    name: 'skill-query',
    icon: 'ic-outline-menu-book',
    pathName: AppRouteNames.SkillQuery,
  },
  {
    name: 'character-simulator',
    icon: '@potum',
    pathName: AppRouteNames.CharacterSimulator,
  },
  {
    name: 'skill-simulator',
    icon: 'ant-design:build-outlined',
    pathName: CharacterSimulatorRouteNames.Skill,
  },
  {
    name: 'enchant-simulator',
    icon: 'mdi-cube-scan',
    pathName: AppRouteNames.EnchantSimulator,
  },
  {
    name: 'enchant-doll',
    icon: 'ant-design:calculator-outlined',
    pathName: AppRouteNames.EnchantDoll,
  },
  {
    name: 'item-query',
    icon: 'jam-box',
    pathName: AppRouteNames.ItemQuery,
  },
  {
    name: 'crystal-query',
    icon: 'bx-bx-cube-alt',
    pathName: AppRouteNames.CrystalQuery,
  },
  {
    name: 'damage-calculation',
    icon: 'mdi-sword',
    pathName: AppRouteNames.DamageCalculation,
  },
  {
    name: 'trait-query',
    icon: 'ic:outline-pentagon',
    pathName: AppRouteNames.TraitQuery,
  },
  {
    name: 'registlet-query',
    icon: 'mdi:book-outline',
    pathName: AppRouteNames.RegistletQuery,
  },
  {
    name: 'glossary-query',
    icon: 'mdi:tag-outline',
    pathName: AppRouteNames.GlossaryQuery,
  },
  {
    name: 'main-quest-calc',
    icon: 'mdi:book-outline',
    pathName: AppRouteNames.MainQuestCalc,
  },
]
