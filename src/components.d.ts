import { RouterLink, RouterView } from 'vue-router'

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

declare module '@vue/runtime-core' {
  export interface GlobalComponents {
    RouterView: typeof RouterView
    RouterLink: typeof RouterLink

    CyModal: typeof CyModal
    CyInputCounter: typeof CyInputCounter
    CyListItem: typeof CyListItem
    CyIcon: typeof CyIcon
    CyTitleInput: typeof CyTitleInput
    CyPopover: typeof CyPopover
    CyTransition: typeof CyTransition
    CyLoadingContent: typeof CyLoadingContent

    CyButtonRadioGroup: typeof CyButtonRadioGroup
    CyButtonToggle: typeof CyButtonToggle
    CyButtonIcon: typeof CyButtonIcon

    CyTabs: typeof CyTabs
    CyTab: typeof CyTab
  }
}
