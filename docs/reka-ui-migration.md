# Reka UI 基礎元件遷移與交接

目前通用控制項位於 [src/components/ui](../src/components/ui/)。元件選用與檔案位置見[共用元件的邊界](./ui-ux-guidelines.md#共用元件的邊界)。以下保留當時的遷移與驗證紀錄，部分舊元件已移除或更名。

優先沿用現有圖示、色票和 Tailwind 樣式。若 Reka UI 的預設行為更適合實際用法，可以調整樣式或操作，並在對應批次記錄差異。以呼叫頁面的使用流程為驗收依據。依專案慣例，無須另外實作或驗收無障礙功能。

## 遷移範圍

| 批次 | 元件                                                           | 接手時的重點                                                                                                                                                                                                              |
| ---- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `cy-button-check`、`cy-button-toggle`、`cy-button-radio-group` | 在既有元件內使用 `Checkbox`、`Switch`、`RadioGroup`。沿用 `CyButtonBase` 和 `src/assets/css/component/button.css`。核對唯讀的 `selected` 搭配 `@click`、`v-model:selected`、`v-model:value`、停用狀態，以及單選項目的值。 |
| 2    | `cy-tabs`、`cy-tab`、`cy-modal`                                | 分頁籤先沿用現有指示器，驗證橫向換行、直向分頁和角色模擬器的路由切換。彈窗沿用 `#app-modals` 與現有插槽，驗證關閉事件、遮罩和內部捲動。                                                                                   |
| 3    | `cy-popover`、`cy-popper`、`cy-options`                        | 驗證點擊、懸停與點擊固定、搜尋清單可用高度、選取後是否關閉，以及選項清單底部的新增按鈕。                                                                                                                                  |
| 4    | `cy-input-counter`、`cy-pagination`、`cy-button-dropdown`      | 驗證空值、上下限、手動跳頁、`changed` 與展開狀態。                                                                                                                                                                        |

一般按鈕、圖示、文字輸入、分隔線、清單外觀、載入畫面、標頭與轉場可繼續使用現有元件。

## 驗證與交接

1. 每批變更前先查看 `src/app/registGlobalComponents.ts` 與實際呼叫端，確認哪些 props、事件或插槽影響頁面操作。
2. 對變更檔案執行 `yarn exec eslint <file>` 和 `yarn exec prettier --check <file>`，再執行 `yarn type-check`。
3. 執行 `yarn dev`，在 Chrome 開啟 [localhost:9039](http://localhost:9039)。首批先驗證設定頁的夜間模式和字型切換，再驗證道具查詢的篩選與排序。需要角色存檔時，可從設定頁匯入 `src/dev/assets/dev-backup/cy-grimoire_20261204.txt`。
4. 在下方記下完成範圍、行為差異、驗證結果與下一批入口。需要再現的頁面或操作應寫在對應批次。

## 第 1 批已完成

- `yarn.lock` 鎖定 `reka-ui` `2.12.0`。勾選、開關和單選群組沿用 `CyButtonBase`、主題 class 與 `v-model`。單選群組預設水平排列，可用 `orientation="vertical"` 切換。單選指示器用 CSS 重現原 SVG 的外圈和圓點比例，選項值支援字串、數字與 `null`。
- 勾選和開關現在先發出 `update:selected`，再轉送滑鼠 `click`。只監聽 `click` 的呼叫端仍可自行控制 `selected`。單選群組重新點選同一項時也會發出 `update:value`。
- `yarn type-check`、改動元件的 ESLint、改動文件與元件的 Prettier 檢查均通過。
- Chrome 已驗證設定頁的夜間模式與字型切換、道具查詢的單手劍篩選與 ATK 排序，以及角色模擬器「傷害計算 → 基本設定」的敵人屬性可從「無設定」切到火屬性再切回。另以暫時掛載的元件驗證停用按鈕與只監聽 `click` 的勾選。

## 第 2 批已完成

- `cy-tabs` 和 `cy-tab` 由 Reka UI 管理選取狀態，沿用可跨列和直向顯示的指示器。角色模擬器的導頁接到分頁值變更，裝備欄位以 `fieldId` 選取對應欄位。
- `cy-modal` 使用 `Dialog`，沿用現有插槽、遮罩、尺寸與關閉事件。新增 Esc 關閉和背景捲動鎖定，彈窗內開啟的 Popover 可正常接收滑鼠操作。
- Chrome 已驗證角色頁導覽、裝備欄位切換、橫向換列和直向指示器，以及設定彈窗的關閉按鈕、遮罩、Esc、焦點回復和背景捲動鎖定。

## 第 3 批已完成

- `cy-popover` 和 `cy-popper` 由 Reka UI 處理浮層定位和外部關閉。沿用 `#app-popovers`、`shown` 與 `hide` 插槽資料，以及搜尋清單使用的可用高度變數。舊的全域關閉事件和專案直接引用的 `@floating-ui/dom` 已移除。
- `cy-options` 使用 `Listbox`，以選項 ID 對接選取狀態，仍將呼叫端原有的值傳回。保留自訂標題、選項內容和新增按鈕。
- Chrome 已驗證道具查詢的模式選擇、能力清單位置和選取後保持開啟。另以暫時掛載的元件驗證懸停、點擊固定、外部關閉、物件選項、新增按鈕，以及彈窗內浮層的點擊和關閉。

## 第 4 批已完成

- `cy-input-counter` 使用 `NumberField`，保留步長、小數及上下限按鈕。清空時以 `0` 套用範圍，抵達上下限時停用對應的增減按鈕。
- `cy-pagination` 使用 `Pagination`，保留手動輸入和 `changed`。手動輸入會取整並限制在有效頁範圍，空結果停用分頁操作。
- `cy-button-dropdown` 使用 `Collapsible`，保留初始展開、停用與內容插槽。現有頁面沒有直接用例，以暫時掛載的元件驗證開合。
- Chrome 已驗證道具查詢的手動跳頁、下一頁、首尾頁和邊界，以及角色模擬器的慣性加成上限。另以暫時掛載的元件驗證數值增減、小數、清空、範圍限制、零頁停用和 `changed` 次數。
