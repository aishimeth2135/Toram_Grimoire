import { useI18n } from 'vue-i18n'

import CY from '@/shared/utils/Cyteria'

import { useNotify } from './Notify'

type ExportBuildsSaveHandler = (fileName: string, dataString: string) => void

type ExportBuildsOptions = {
  readonly save: (handleSave: ExportBuildsSaveHandler) => void
  readonly loaded: (dataResult: string) => void
}

export function useExportBuild({ save, loaded }: ExportBuildsOptions) {
  const { t } = useI18n()
  const notify = useNotify()

  const exportBuild = () => {
    try {
      const handleSave: ExportBuildsSaveHandler = (fileName, dataString) => {
        CY.file.save({
          data: dataString,
          fileName,
        })
      }
      save(handleSave)
    } catch (_error) {
      notify.error(t('common.export-build.save-unknown-error-tips'))
      return
    }
  }

  const importBuild = () => {
    CY.file.load({
      succeed: res => {
        try {
          loaded(res)
          notify.success(t('common.export-build.load-success-tips'))
        } catch (_error) {
          notify.error(t('common.export-build.load-failed-tips'))
        }
      },
      error: () => notify.error(t('common.export-build.load-unknown-error-tips')),
      checkFileType: fileType => {
        if (fileType !== 'txt') {
          notify.error(t('common.export-build.load-wrong-file-type-tips'))
          return false
        }
        return true
      },
    })
  }

  return {
    exportBuild,
    importBuild,
  }
}
