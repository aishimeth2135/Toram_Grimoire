import { markRaw } from 'vue'

import Grimoire from '@/shared/Grimoire'

import { EnemyDebuff } from './EnemyDebuff'
import { EnemyDebuffTypes } from './enums'

const debuffCaptionKeys = {
  'weaken': 'character-simulator.enemy-debuffs.captions.weaken',
  'armor-break': 'character-simulator.enemy-debuffs.captions.armor-break',
} as const satisfies { [K in EnemyDebuffTypes]: `character-simulator.enemy-debuffs.captions.${K}` }

const debuffKeys = {
  'weaken': 'character-simulator.enemy-debuffs.weaken',
  'armor-break': 'character-simulator.enemy-debuffs.armor-break',
} as const satisfies { [K in EnemyDebuffTypes]: `character-simulator.enemy-debuffs.${K}` }

export default class EnemyDebuffService {
  readonly allEnemyDebuffList: EnemyDebuff[]

  private constructor() {
    this.allEnemyDebuffList = []
  }

  static create(): EnemyDebuffService {
    return markRaw(new EnemyDebuffService())
  }

  init() {
    this.allEnemyDebuffList.splice(
      0,
      this.allEnemyDebuffList.length,
      ...Object.values(EnemyDebuffTypes).map(type =>
        EnemyDebuff.create(
          Grimoire.i18n.t(debuffKeys[type]),
          type,
          Grimoire.i18n.t(debuffCaptionKeys[type])
        )
      )
    )
  }
}

export { EnemyDebuff, EnemyDebuffTypes }
