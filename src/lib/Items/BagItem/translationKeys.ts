import { lookupTranslationKey } from '@/shared/utils/translation'

export type ObtainType =
  | 'mobs'
  | 'boss'
  | 'mini_boss'
  | 'quest'
  | 'smith'
  | 'synthesist'
  | 'unknown'
  | 'other'
  | 'box'
  | 'raid'
  | 'exchange'
  | 'ex_skill'

export const obtainTypeKeys = {
  mobs: 'common.Equipment.obtain.mobs',
  boss: 'common.Equipment.obtain.boss',
  mini_boss: 'common.Equipment.obtain.mini_boss',
  quest: 'common.Equipment.obtain.quest',
  smith: 'common.Equipment.obtain.smith',
  synthesist: 'common.Equipment.obtain.synthesist',
  unknown: 'common.Equipment.obtain.unknown',
  other: 'common.Equipment.obtain.other',
  box: 'common.Equipment.obtain.box',
  raid: 'common.Equipment.obtain.raid',
  exchange: 'common.Equipment.obtain.exchange',
  ex_skill: 'common.Equipment.obtain.ex_skill',
} as const satisfies { [K in ObtainType]: `common.Equipment.obtain.${K}` }

export function getObtainTypeKey(type: string | undefined) {
  return lookupTranslationKey(obtainTypeKeys, type ?? '') ?? obtainTypeKeys.unknown
}
