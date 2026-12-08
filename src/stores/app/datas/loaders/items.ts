import { InitCrystalIcons } from '@/shared/services/Images'

import ItemsSystem from '@/lib/Items'

import { DatasStoreBase } from '../DatasStoreBase'
import { prepareConsumablesDataset } from '../utils/DownloadConsumablesDataset'
import { prepareCrystalDataset } from '../utils/DownloadCrystalDataset'
import { prepareEquipmentDataset } from '../utils/DownloadEquipmentDataset'
import { LoadConsumables } from '../utils/LoadConsumables'
import { LoadCrystals } from '../utils/LoadCrystals'
import { LoadEquipments } from '../utils/LoadEquipments'

const initItemsInstance = () => {
  if (DatasStoreBase.Items === null) {
    DatasStoreBase.Items = ItemsSystem.create()
  }
  return DatasStoreBase.Items
}

export async function prepareItems(): Promise<() => Promise<void>> {
  const itemSystem = initItemsInstance()
  const build = await prepareEquipmentDataset(data => {
    const draft = ItemsSystem.create()
    LoadEquipments(draft, data)
    return draft.equipments
  })
  return async () => {
    itemSystem.equipments = await build()
  }
}

export async function prepareCrystals(): Promise<() => Promise<void>> {
  const itemSystem = initItemsInstance()
  const build = await prepareCrystalDataset(data => {
    const draft = ItemsSystem.create()
    LoadCrystals(draft, data)
    return draft.crystals
  })
  return async () => {
    const crystals = await build()
    await InitCrystalIcons()
    itemSystem.crystals = crystals
  }
}

export async function prepareConsumables(): Promise<() => Promise<void>> {
  const itemsSystem = initItemsInstance()
  const build = await prepareConsumablesDataset(LoadConsumables)
  return async () => {
    itemsSystem.consumablesRoot = await build()
  }
}
