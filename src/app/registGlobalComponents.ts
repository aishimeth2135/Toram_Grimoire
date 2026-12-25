import type { App } from 'vue'

import CyButtonIcon from '@/components/ui/button/cy-button-icon.vue'
import CyButtonRadioGroup from '@/components/ui/button/cy-button-radio-group.vue'
import CyButtonToggle from '@/components/ui/button/cy-button-toggle.vue'
import CyListItem from '@/components/ui/cy-list-item.vue'
import CyLoadingContent from '@/components/ui/cy-loading-content.vue'
import CyInputCounter from '@/components/ui/form/cy-input-counter.vue'
import CyTitleInput from '@/components/ui/form/cy-title-input.vue'
import CyIcon from '@/components/ui/icon/cy-icon.vue'
import CyModal from '@/components/ui/overlay/cy-modal.vue'
import CyPopover from '@/components/ui/overlay/cy-popover.vue'
import CyTab from '@/components/ui/tabs/cy-tab.vue'
import CyTabs from '@/components/ui/tabs/cy-tabs.vue'
import CyTransition from '@/components/ui/transition/cy-transition.vue'

export default function (app: App<Element>) {
  app.component('cy-icon', CyIcon)
  app.component('cy-input-counter', CyInputCounter)
  app.component('cy-list-item', CyListItem)
  app.component('cy-modal', CyModal)
  app.component('cy-title-input', CyTitleInput)
  app.component('cy-popover', CyPopover)
  app.component('cy-transition', CyTransition)
  app.component('cy-loading-content', CyLoadingContent)

  app.component('cy-button-radio-group', CyButtonRadioGroup)
  app.component('cy-button-toggle', CyButtonToggle)
  app.component('cy-button-icon', CyButtonIcon)

  app.component('cy-tabs', CyTabs)
  app.component('cy-tab', CyTab)
}
