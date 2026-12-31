import { AppRouteNames } from './enums'

export const PAGE_TITLE_KEYS = {
  [AppRouteNames.Home]: 'app.page-title.home',
  [AppRouteNames.BookView]: 'app.page-title.book-main',
  [AppRouteNames.BookPreview]: 'app.page-title.book-preview',
  [AppRouteNames.CharacterSimulator]: 'app.page-title.character-simulator',
  [AppRouteNames.SkillQuery]: 'app.page-title.skill-query',
  [AppRouteNames.DamageCalculation]: 'app.page-title.damage-calculation',
  [AppRouteNames.EnchantSimulator]: 'app.page-title.enchant-simulator',
  [AppRouteNames.EnchantDoll]: 'app.page-title.enchant-doll',
  [AppRouteNames.GlossaryQuery]: 'app.page-title.glossary-query',
  [AppRouteNames.About]: 'app.page-title.about',
  [AppRouteNames.ItemQuery]: 'app.page-title.item-query',
  [AppRouteNames.CrystalQuery]: 'app.page-title.crystal-query',
  [AppRouteNames.ChromaticTransSimulator]: 'app.page-title.chromatic-trans-simulator',
  [AppRouteNames.ItemPrice]: 'app.page-title.item-price',
  [AppRouteNames.TraitQuery]: 'app.page-title.trait-query',
  [AppRouteNames.ConsumableQuery]: 'app.page-title.consumable-query',
  [AppRouteNames.MainQuestCalc]: 'app.page-title.main-quest-calc',
  [AppRouteNames.RegistletQuery]: 'app.page-title.registlet-query',
} as const satisfies Partial<Record<AppRouteNames, `app.page-title.${string}`>>
