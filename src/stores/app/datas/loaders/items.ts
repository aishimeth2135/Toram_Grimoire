import { InitCrystalIcons } from '@/shared/services/Images'

import ItemsSystem from '@/lib/Items'

import { DatasStoreBase } from '../DatasStoreBase'
import {
  downloadConsumablesDataset,
  recoverConsumablesDataset,
} from '../utils/DownloadConsumablesDataset'
import { downloadCrystalDataset, recoverCrystalDataset } from '../utils/DownloadCrystalDataset'
import {
  downloadEquipmentDataset,
  recoverEquipmentDataset,
} from '../utils/DownloadEquipmentDataset'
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
  const equipmentData = await downloadEquipmentDataset()
  return async () => {
    const build = (data: typeof equipmentData) => {
      const draft = ItemsSystem.create()
      LoadEquipments(draft, data, true)
      return draft.equipments
    }
    try {
      itemSystem.equipments = build(equipmentData)
    } catch (error) {
      if (!(await recoverEquipmentDataset())) {
        throw error
      }
      itemSystem.equipments = build(await downloadEquipmentDataset())
    }
  }
}

export async function prepareCrystals(): Promise<() => Promise<void>> {
  const itemSystem = initItemsInstance()
  const rows = await downloadCrystalDataset()
  return async () => {
    const build = (input: typeof rows) => {
      const draft = ItemsSystem.create()
      LoadCrystals(draft, input)
      return draft.crystals
    }
    let crystals
    try {
      crystals = build(rows)
    } catch (error) {
      if (!(await recoverCrystalDataset())) {
        throw error
      }
      crystals = build(await downloadCrystalDataset())
    }
    await InitCrystalIcons()
    itemSystem.crystals = crystals
  }
}

export async function prepareConsumables(): Promise<() => Promise<void>> {
  const itemsSystem = initItemsInstance()
  const consumables = await downloadConsumablesDataset()
  return async () => {
    try {
      itemsSystem.consumablesRoot = LoadConsumables(consumables)
    } catch (error) {
      if (!(await recoverConsumablesDataset())) {
        throw error
      }
      itemsSystem.consumablesRoot = LoadConsumables(await downloadConsumablesDataset())
    }
  }
}
