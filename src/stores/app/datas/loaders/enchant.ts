import Grimoire from '@/shared/Grimoire'

import EnchantSystem from '@/lib/Enchant'

import { DatasStoreBase } from '../DatasStoreBase'

export async function prepareEnchant(): Promise<() => Promise<void>> {
  return async () => {
    DatasStoreBase.Enchant ??= EnchantSystem.create(Grimoire.Character)
  }
}
