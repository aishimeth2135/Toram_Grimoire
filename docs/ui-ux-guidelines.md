# Toram Grimoire UI/UX 設計準則

本文件是 Toram Grimoire 的正式 UI/UX 設計準則，適用於所有頁面與元件的設計、實作及審查。

玩家在做決定時，應能看清楚**正在操作的對象、目前生效的設定，以及下一步會改變什麼**。空間不足時，先收起低頻管理工具，保留辨識對象、判斷結果與取消操作所需的資訊。

| 要做的事             | 先看哪裡                          | 要確認的問題                             |
| -------------------- | --------------------------------- | ---------------------------------------- |
| 安排頁面與導覽       | [頁面與空間](#頁面與空間)         | 窄版能否一邊操作、一邊核對結果？         |
| 調整主題與樣式       | [視覺基準](#視覺基準)             | 日夜模式下，文字、位置與狀態是否都清楚？ |
| 設計查詢、編輯與選擇 | [操作與狀態](#操作與狀態)         | 選取、套用、關閉各會改變什麼？           |
| 選用或修改控制項     | [共用元件的邊界](#共用元件的邊界) | 誰持有狀態、處理事件、決定何時寫入？     |
| 處理載入、通知與確認 | [全站操作回饋](#全站操作回饋)     | 玩家要等待、查看結果，還是決定是否執行？ |
| 審查與更新規範       | [驗收與維護](#驗收與維護)         | 哪些情境受影響？哪些是單一頁面的例外？   |

各節說明跨頁原則。範例中的頁面尺寸、資料限制與操作步驟只適用於該情境。色值、元件介面與遊戲規則分別以共用樣式、元件及資料模型為準。[手動驗收情境](#手動驗收情境)列出操作與預期結果，實測結果另行記錄。

## 頁面與空間

### 依操作順序安排資訊

先走一次「選對象 → 看現況 → 做選擇 → 看影響 → 完成或返回」。純查詢可以在看完結果時結束。把每一步需要同時比對的資訊放在一起，其他內容按需展開。

- **頁首**保留目前對象、切換入口與跨區常用工具。名稱、等級與切換箭頭可以共用一列，避免頁名、圖示和摘要重複占位。
- **工作區**先顯示正在操作的物件，再列出候選項目。讓篩選貼近清單、步進貼近數值、影響說明貼近提交動作。同名裝備要能靠精鍊、鍛晶與特性分辨。
- **結果**依比對頻率安排。反覆調整時，寬版讓結果常駐，窄版保留摘要與展開入口，例如[附魔模擬](../src/views/Enchant/EnchantSimulator/index.vue)。依序作答時，結果接在最後一題，方便回看選擇，例如[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)。
- **導覽與管理**分開跨頁目的地、頁內檢視與物件管理。收合導覽後，讓所在分類或「更多」承接目前位置的標記。改名、排序與刪除放在對應物件的管理選單。

### 依可用寬度調整

從單欄開始。扣除側欄、內距與工具列後，若名稱、數值與操作仍能完整顯示，再增加欄數。切換版面時保留選取、輸入和結果，同一份結果只留一個可操作入口或常駐區。

- **容器寬度**決定內容能否並排。例如[角色模擬](../src/views/CharacterSimulator/index.vue)的 `.sim-book` 達 `62.5rem` 時顯示側欄與能力欄，[裝備頁](../src/views/CharacterSimulator/character-equipment-fields/index.vue)到 `71.875rem` 才把目前裝備與裝備庫並排。兩者可以在不同時機切換。
- **視窗寬度**用於相對視窗定位的介面。例如換裝比較從 `760px` 起並排，[傷害面板](../src/views/CharacterSimulator/character-damage/index.vue)從 [`wd`](../src/tailwind.css) 起顯示右側設定，較窄時切換分頁。
- **長內容**讓名稱換行增高，保留單位、正負號與按鈕。只有能從選單或詳情讀回全名的入口才截斷。技能樹、圖表與寬表格可局部橫捲，整頁不應左右滑動。
- **固定區域**預留安全區和內容尾端空間。捲到末列、打開軟鍵盤再收起，最後一個操作仍要能點到。

## 視覺基準

紙面承載資料，櫻色標示操作與位置，淡金標示章節與焦點物件。清單靠對齊與淡線分列，避免每列再加外框、陰影或裝飾。

### 功能頁背景

功能頁在 [AppLayoutMain](../src/components/app-layout/app-layout-main.vue) 加上 `class="paper-theme"`。使用 [QueryPage](../src/components/query/query-page.vue) 時，元件已包含這層版面。[共用版面樣式](../src/assets/css/component/app-layout.css)讓日間的淡藍色從上緣漸淡至頁底色，夜間使用純色 `--app-haze`。頁面不另加全頁漸層或覆寫底色。

浮層上的 `.paper-theme` 只提供文字基準，底色由浮層指定。[首頁與關於本站](./homepage-design.md)共用庭院場景，插畫及專用配色留在[庭院版面](../src/views/Home/courtyard-layout.vue)。

### 紙面與控制項

[全站入口](../src/main.ts)載入[基礎樣式](../src/assets/css/main.css)與[共用紙面樣式](../src/assets/css/component/paper.css)。可直接使用下列類別。`sim-` 開頭的樣式只用於[角色模擬](../src/views/CharacterSimulator/simulator.css)。

| 用途     | 用法                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 資料區塊 | `.paper-surface` 提供淡框、圓角、主題透明度與淺陰影。                                                                                                                                                   |
| 實底內容 | `.paper-frame` 保留淡框與圓角，陰影由呼叫端決定。適合[浮層選單](../src/components/ui/overlay/paper-menu.vue)與[技能卡片](../src/components/views/skill/branch/layouts/skill-branch-layout-normal.vue)。 |
| 章節標題 | `.paper-title` 搭配 `.paper-rule`，用星芒和細線分節。                                                                                                                                                   |
| 操作     | 一般按鈕用 `.paper-action`，主要動作再加 `.paper-action-primary`。                                                                                                                                      |
| 分頁     | `.paper-tabs` 內的 `.paper-action` 以 `.active` 標示選取。`CyTabs` 預設使用同一外觀，以 `data-state` 表示選取。                                                                                         |
| 輸入     | `.paper-field` 統一外框、焦點色與輸入文字色。保留單位、清除與加減按鈕的空間。                                                                                                                           |

紙面預設不透明。背景模糊可用時，局部調整 `--app-paper-alpha`，只改底色的透明度。偏好降低透明度時維持實色。插畫未載入時仍要有底色，文字、圖示和數值都要清楚。

### 色彩依用途選擇

[colors.css](../src/assets/css/colors.css) 定義共用色值，[tailwind.css](../src/tailwind.css) 將用途對應到 `--app-*` 變數。[夜間設定](../src/stores/app/setting.ts)在根元素切換 `theme--night-mode`。範本優先用完整的 Tailwind 類別，手寫 CSS 與圖表直接讀取共用變數。

| 用途                   | 類別與使用時機                                                                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 頁底、紙面、分隔與遮罩 | 局部頁底用 `bg-haze`，實底用 `bg-paper`。分隔用 `border-line` 或 `divide-line`。`bg-scrim` 已含透明度。                                                               |
| 文字                   | 名稱與值用 `text-ink`，分類、單位與說明用 `text-muted`。`text-title` 預設同輔助色，可在[設定](../src/views/app/app-settings/app-settings.vue)等區域局部調整。         |
| 一般操作與焦點         | 文字用 `text-primary-ink`。淡底用 `bg-primary-tint`，一般色塊用 `bg-primary-surface`。外框用 `border-primary-line`，焦點用 `focus:border-primary-focus`。             |
| 目前位置與選取         | `bg-primary-selected` 搭配勾號、側線或 `bg-primary-mark` 底線。選取、展開、範圍分別用 `shadow-selected-edge`、`shadow-expanded-edge`、`shadow-range-edge`。           |
| 主要動作               | 自訂控制項用 `bg-primary-solid text-on-primary enabled:hover:bg-primary-solid-hover`。`white` 和 `black` 會隨主題切換，固定櫻色底上的文字與勾號用 `text-on-primary`。 |
| 生效、增益與損失       | `text-positive`、`text-loss` 搭配文字、勾號或正負號。無法判斷高低好壞時保留一般文字色。                                                                               |
| 章節與特殊物件         | `text-gold` 用於星芒，`text-gold-ink` 用於小字序號，`border-rule` 用於淡金框。候選清單不逐列描金。                                                                    |
| 檢視與步進             | 分頁底色用 `bg-tabs`，未選分頁文字由 `.paper-tabs` 套用 `--app-tab-ink`。步進模式用 `bg-adjust`，選中時用固定深底白字。                                               |

### 維護共用色

- 在 `:root` 定義日間和固定色，只在 `html.theme--night-mode` 覆寫隨主題改變的值。需要新的 Tailwind 類別時，在 `@theme inline` 依用途命名，例如 `--color-primary-ink: var(--app-primary-ink)`。保留 `--color-*: initial`，只供 CSS 或圖表使用的數字色階留在色表。
- 其他色系以 `tint` 表示淡底、`accent` 表示強調、`ink` 表示文字。[裝備標籤](../src/views/CharacterSimulator/common/equipment-label-colors.ts)用 `bg-label-red` 等完整類別，保留存檔色名。[染色資料](../src/lib/Items/Dye/DyeColors.ts)及色票文字依實際顏色呈現，不隨主題反轉。
- 刪除色階前，同時檢查樣式、裝備標籤、[技能圖片匯出](../src/lib/Character/SkillBuild/utils.ts)與[傷害圖表](../src/views/CharacterSimulator/character-dashboard/character-dashboard-damage-charts.vue)。圖表會組合色系與色階來讀取變數，搜尋完整變數名會漏掉這些用法。

### 字級、間距與形狀

- **閱讀**沿用[站內字型](../src/assets/css/font/font.css)和[字級設定](../src/tailwind.css)。內文與章節標題以 `1rem` 為基準，標題用正常字重，輔助字約 14–15px，物件名稱可用 `text-lg`。避免合成粗體與斜體。
- **間距**以 4px 為基準。圖文間隔約 4–8px，卡片內距與區塊間距約 12–16px。先縮裝飾和留白，再調整文字。一般紙面用 1px 淡框與 14px 圓角，操作和搜尋框用 12px 圓角。
- **點按**主要控制項以至少 44px 高為目標，圖示也要有可點內距。寬版角色模擬的技能步進按鈕可縮至 `2.25rem`，這是密集操作的局部例外。
- **圖示與文案**操作優先用 `cy-icon` 搭配 `lucide:`。裝備、技能與鍛晶保留[遊戲圖示](../src/assets/images/)。欄位和重要動作保留文字，窄版先隱藏重複表意的圖示。介面文字沿用[語系檔](../src/locales/zh-TW/)，用操作名稱指引玩家，避免「點右上角」等位置描述。

## 操作與狀態

### 讓玩家知道何時生效

同一個決策區只強調一個下一步。主要動作用具體動詞，例如「更換主手」。取消與編輯用一般操作樣式。刪除與清空另放，說清楚影響對象及能否復原。

| 狀態       | 玩家應能判斷                     | 例子                                                                                                                                                  |
| ---------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 選取與生效 | 正在查看哪一筆？目前套用哪一筆？ | [配置選擇](../src/views/CharacterSimulator/common/common-build-page.vue)中，A 生效、選看 B 時，勾號在 B，「使用中」仍在 A。按「套用」才改變角色綁定。 |
| 預覽與提交 | 如果確認，哪些項目會一起改變？   | [更換裝備](../src/views/CharacterSimulator/character-equipment-fields/index.vue)先比較候選。若會卸下副手，提交前提示。若不相容，說明原因並停用更換。  |
| 即時編輯   | 哪些修改已經寫入？               | 改名可直接寫入正在查看的配置，即使角色尚未套用。已寫入的內容用「關閉」，「取消」只用於可放棄的變更。                                                  |
| 展開與選用 | 展開詳情會改變選項嗎？           | [附魔布偶候選結果](../src/views/Enchant/EnchantDoll/enchant-doll-result-item.vue)的箭頭只展開明細，單選才決定要匯出的配置。                           |
| 提交與復原 | 能否安全回到操作前？             | 在比較面板確認換裝或卸下後，直接更新裝備欄位。從裝備庫旁直接卸下時，提供[復原](#通知與復原)，並一併還原連動卸下的副手。                               |

### 清單、搜尋與數值

1. **先定位，再展開。** 說明可搜尋的對象，讓已套用的條件可見、可清除。清除文字保留其他篩選，重設才回到預設。查看詳情後返回原清單，保留條件、選取與捲動位置。移除項目後讓玩家能接著操作相鄰項目。
2. **空白狀態給出下一步。** 首次沒有資料時，說明缺什麼，提供「新增裝備」等入口。查無結果時保留條件並提供清除入口。比較無變動時可切到「全部」。載入中、載入失敗及功能不支援各自說明，避免顯示成零或查無結果。
3. **比較時固定欄位意義。** 名稱靠左，數值靠右，用 `tabular-nums` 對齊。[換裝能力比較](../src/views/CharacterSimulator/character-stats/character-stat-compare.vue)並列原數值與新數值。例如物理貫穿從 45% 變成 40%，新數值顯示 40%。此處綠色表示上升、紅色表示下降，相同維持原色。布林效果用 ✓ 與 — 表示有無。
4. **密集輸入保留上下文。** 標籤、數值、單位與加減放在同一列，直輸時交代範圍，到邊界停用對應方向。調整技能時，讓玩家先看清楚等級或星石、增減方向與步進值。切換圖與清單時保留選擇及數值。

### 勾選、單選與列內展開

- 勾選表示加入集合，單選表示選定一項，開關表示啟用效果。選取狀態沿同一欄對齊，保留名稱與數值的對比。列尾留給設定等獨立操作。圖示、名稱與等級放在一起，長名稱可換行，`Lv.` 和數字保持在同一行。
- [PaperChoice](../src/components/ui/form/paper-choice.vue) 用實心方框與勾號表示選取。勾選後會展開說明時加上 `align-first-line`，讓方框對齊標題首行。[PaperRadio](../src/components/ui/form/paper-radio.vue) 用實心圓點表示選取。能否取消單選由頁面決定，例如[裝備管理](../src/views/CharacterSimulator/character-equipments-manage/character-equipments-manage.vue)的排序方式必選一項，移動目標可再次點選取消。
- 可同時展開的區塊各自保留標題、淡框與內距。收合只影響該區塊的顯示，保留已輸入的條件及選擇。整列和列內控制項共用操作時，一次點擊只更新一次。

### 自訂選擇器的入口與長名稱

入口依序放置對象圖示、目前名稱與展開箭頭。角色可用 `lucide:user-round`，配置用 `lucide:layers`，技能樹用 `lucide:network`。保留兩端圖示和相鄰操作的空間，展開後讓名稱換行顯示全名。

[PaperSelect](../src/components/ui/form/paper-select.vue) 的選單預設與入口同寬，適用於[技能樹選擇](../src/views/CharacterSimulator/character-skill/character-skill-preview-tab/character-skill-preview-tab.vue)。若勾號和「使用中」擠壓名稱，優先加寬選單並預留視窗邊距。[配置選擇](../src/views/CharacterSimulator/common/common-build-page.vue)透過 `menuClass` 設定最小寬度 `min(24rem, calc(100vw - 1.5rem))`，入口可維持原寬。

### 選擇適合的操作層

- **補充說明或少量設定**用列內展開或貼近觸發處的 [PaperMenu](../src/components/ui/overlay/paper-menu.vue)。限制在可用高度內。單選可選完關閉，連續篩選保留選單。
- **比較候選或檢查連動**用 [PaperPanel](../src/components/ui/overlay/paper-panel.vue)。窄版貼底，從 `sm` 起置中，最高 `94dvh`。預設 `max-w-lg`，需要較寬的比較區時傳入 `wide`。標題與操作列保持可見，內容獨立捲動。
- **多步編輯或長清單管理**用 [PaperWorkspace](../src/components/ui/overlay/paper-workspace.vue)。全高工作區保留對象、切換與關閉入口。從預覽轉入編輯時先收起預覽，避免堆疊編輯層。
- **只需一次決定**用[確認框](#確認與取消)。關閉按鈕、可點擊的遮罩、Esc 與[返回](../src/components/ui/overlay/setup.ts)只退出最上層，不順便提交。退出後回到原操作位置。

## 共用元件的邊界

先看[全域註冊](../src/app/registGlobalComponents.ts)、元件與實際呼叫端。共用元件負責外觀、互動與事件，頁面決定資料來源、遊戲限制、路由和寫入時機。只有外觀差異時，優先沿用元件與事件。

### 選用控制項

- **按鈕與選擇** 沿用[按鈕樣式](../src/assets/css/component/button.css)，區分滑過、焦點、按下、選取與停用。[勾選與單選](#勾選單選與列內展開)由呼叫端傳入 `selected` 並處理 `@click`。[CyButtonToggle](../src/components/ui/button/cy-button-toggle.vue) 用 `v-model:selected`。[PaperSelect](#自訂選擇器的入口與長名稱) 用 `v-model` 綁定物件，以 `by` 比對，`badge` 插槽可標示生效狀態。
- **分頁與選單** 少量同級檢視用 [CyTabs](../src/components/ui/tabs/cy-tabs.vue)，以 `v-model` 切換，`plain` 可自訂版面。項目多或名稱長時可用 [CyOptions](../src/components/ui/overlay/cy-options.vue)，用選項 ID 辨識，回傳原值。新增項目由呼叫端處理 `add-item`。
- **查詢與文字輸入** [PaperSearch](../src/components/ui/form/paper-search.vue) 用 `v-model` 綁定搜尋字，清除後回到輸入框。一般文字欄位用 [PaperInput](../src/components/ui/form/paper-input.vue) 的 `v-model:value`。
- **整數輸入** [PaperNumberInput](../src/components/ui/form/paper-number-input.vue) 提供標題、範圍與加減按鈕。需要同列顯示數值範圍與單位時用 [PaperNumberField](../src/components/ui/form/paper-number-field.vue)，內部沿用 [CyInputCounter](../src/components/ui/form/cy-input-counter.vue)。`displayRange` 控制提示，`range` 限制實際值。
- **計數器** `CyInputCounter` 支援單位與極值按鈕，`setValue` 對缺值以 0 起算再限制範圍。[PaperCounter](../src/components/ui/form/paper-counter.vue) 以 `min`、`max` 指定上下限，直輸留空時回填原值。選用前先確認空值與步進行為。
- **清單與分頁控制** [QueryRow](../src/components/query/query-row.vue) 在 `expanded` 改變時同步整頁展開狀態，單列點擊只切換該列。[CyListItem](../src/components/ui/cy-list-item.vue) 以 `selected` 顯示選取，純展示傳入 `pure`。[PaperPagination](../src/components/ui/paper-pagination.vue) 以 `v-model:value` 同步頁碼，`changed` 後由呼叫端決定捲動位置。
- **彈窗與工作區** [CyModal](../src/components/ui/overlay/cy-modal.vue) 關閉時依序發出 `update:visible` 與 `close`，底部操作放在 `footer-actions`。[PaperPanel 與 PaperWorkspace](#選擇適合的操作層) 發出 `close`，由呼叫端控制顯示，`actions` 分別位於面板底部與工作區頁首。

### 共用元件放在哪裡

- [ui](../src/components/ui/) 放通用控制項。輸入與選擇器放在 [form](../src/components/ui/form/)，浮層放在 [overlay](../src/components/ui/overlay/)。`Paper*` 元件直接匯入。新增全域元件時同步更新[註冊](../src/app/registGlobalComponents.ts)與[型別宣告](../src/components.d.ts)。
- [app-layout](../src/components/app-layout/) 放全站版面與導覽。[query](../src/components/query/) 放跨資料類型的查詢頁、工具列與清單列。搜尋條件及顯示資料由呼叫端提供。
- [components/views](../src/components/views/) 依遊戲領域分組，例如[技能樹](../src/components/views/skill/skill-tree-diagram.vue)、[道具查詢](../src/components/views/items/category-query.vue)與[附魔結果](../src/components/views/enchant/enchant-result.vue)。單頁流程留在對應的 [views](../src/views/) 目錄。共用元件不從頁面匯入元件或狀態。

## 全站操作回饋

先判斷操作是否已生效、玩家能否繼續操作。需要決定時，在生效前說明後果。操作完成且能安全復原時，把復原入口放在結果旁。

| 情境                   | 元件與入口                                                                                                      | 玩家需要看見的資訊                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 進入頁面前準備資料     | [app-initialize](../src/views/app/app-initialize.vue) 配合 [initializePage](../src/shared/services/ViewInit.ts) | 目的頁、已完成項數、尚缺的資料。失敗時列出失敗項目與重試入口。     |
| 在目前頁面等待工作完成 | [app-loading](../src/views/app/app-loading.vue) 配合 [useLoading](../src/shared/composables/Notify.ts)          | 具體工作名稱，例如「正在尋找退潛項目」。無法量測進度時用旋轉圖示。 |
| 告知結果或操作限制     | [app-notify](../src/views/app/app-notify.vue) 配合 [useNotify](../src/shared/composables/Notify.ts)             | 操作對象、結果及可用的下一步，例如「已更新主手裝備」旁的「復原」。 |
| 執行前需要一次決定     | [app-confirm](../src/views/app/app-confirm.vue) 配合 [useConfirm](../src/shared/composables/Confirm.ts)         | 操作名稱、影響對象、能否復原及取消入口。                           |

[App.vue](../src/App.vue) 統一管理顯示順序，由上至下為初始化、操作載入、確認框、通知。阻擋操作時，下層頁面、選單和彈窗都不能收到點擊。等待期間暫緩顯示確認框，等待或確認期間隱藏通知並暫停計時。

這四種回饋沿用 `.paper-theme` 與 `.paper-surface`。保留原頁背景時用 `bg-scrim`，通知不加遮罩。兩種載入畫面共用[魔法書圖示](../src/views/app/app-initialize-logo.vue)，降低動態效果時仍能從文字和圖示辨識狀態。

### 換頁與操作等待

全站語系就緒前使用初始化面板。進入頁面時由[路由](../src/router/utils.ts)選擇載入模式。以下時間與筆數由全站元件與狀態管理統一控制，頁面不另設計時器。

| 模式       | 使用情境                                                           | 顯示方式                                                                                                                               |
| ---------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `blocking` | 預設模式，例如首次進入[角色模擬](../src/router/Character/index.ts) | 沿用[功能頁背景](#功能頁背景)，紙面置中。最多列四筆未完成項目，可展開全部。等候 3 秒才提示初次載入可能較久，短螢幕優先收起裝飾與提示。 |
| `deferred` | 同分類換頁，例如裝備切到鍛晶                                       | 資料與語系齊全時略過。否則等待 250ms 才顯示精簡面板，只列一筆未完成項目。失敗時立即顯示錯誤。                                          |
| `silent`   | [文章模板](../src/router/Book/index.ts)背景預載角色能力與裝備      | 預載本身不顯示遮罩。頁面語系另行初始化。                                                                                               |

- **進度與失敗** 以[資料初始化完成](../src/stores/app/datas/index.ts)為計數時點，頁面所需語系合計一項。資料就緒且路由完成後才收起面板。失敗時清單獨立捲動，「重新載入」保持可見。只有[初始化流程](../src/shared/services/ViewInit.ts)提供取消處理時才顯示「返回首頁」。
- **頁內工作** 用 `const loading = useLoading()` 取得載入控制方法。呼叫 `const finish = loading.show(text)` 後立即阻止重複操作，持續 200ms 才顯示面板。每項工作在自己的 `finally` 呼叫 `finish()`。[工作重疊](../src/stores/app/loading.ts)時顯示最近開始且尚未完成的工作，全部結束後才解除遮罩。

### 通知與復原

- **位置與辨識** 通知預留頂部安全區，避開底部導覽與提交按鈕。窄版在上方置中，[視窗達 `wd`](../src/tailwind.css) 後靠右上方顯示。透過 `const notify = useNotify()` 取得通知函式。一般、成功、警告、錯誤分別使用 `notify()`、`notify.success()`、`notify.warning()`、`notify.error()`。用圖示與語意色區分，正文維持 `text-ink`。長名稱可換行，關閉與復原按鈕至少 44px 高。
- **顯示時間** [通知佇列](../src/stores/app/notify.ts)最多同時顯示三筆，排隊和瀏覽器分頁隱藏時不計時。一般與成功 4 秒、警告 6 秒、錯誤或附操作的通知 8 秒。相同 `id` 合併次數，每次增加 1 秒，剩餘時間最多 8 秒。需要玩家讀完的[自動存檔錯誤](../src/shared/composables/AutoSave.ts)用 `persistent: true` 保留到手動關閉。
- **復原條件** 用 `notify.undo()` 提供復原。呼叫端負責保存原值、檢查對象和連動狀態，確認可安全還原再執行。`onUndo` 回傳 `false` 時保留通知並說明原因，可用 `failureMessage` 指明限制。一般通知動作回傳 `false` 或設定 `dismissOnClick: false` 也會保留通知，實際移除時才呼叫 `onDismiss`。

### 確認與取消

- **文案與版面** 透過 `const { confirm } = useConfirm()` 取得確認函式。簡短詢問可用 `confirm(message)`。移除、刪除或重置時使用 `variant: 'danger'`，以 `title` 說明操作、`message` 指明對象與後果、`confirmText` 標示具體動詞。取消在左，主要動作在右。長內容在紙面內捲動，操作列保持可見。參考[移除附魔配置](../src/views/Enchant/EnchantSimulator/index.vue)與[刪除傷害自訂項目](../src/views/DamageCalculation/damage-calculation-item.vue)。
- **生效時機** [確認要求](../src/stores/app/confirm.ts)依序顯示，呼叫端只在 `await confirm(...)` 回傳 `true` 後提交。取消按鈕、Esc、在遮罩上按下並放開、[路由返回](../src/router/index.ts)都要讓當前要求回傳 `false`，且只處理一次。返回先關閉確認框，保留原頁和[下層面板](../src/components/ui/overlay/setup.ts)。

## 驗收與維護

### 通用檢查

依改動選擇相關項目與[手動驗收情境](#手動驗收情境)。記錄實測頁面、資料狀態、操作與結果，另列未測項目。

- [ ] **版面** 檢查 320、390、430、768、1024、1366px 及實際切換點兩側。展開與收合側欄，調整站內字級，確認長名稱、負值、百分比、末列與固定操作都能讀取或點按。
- [ ] **外觀** 檢查日間、夜間、降低透明度、背景或字型載入失敗。移開滑鼠後仍能辨認目前位置、已選、使用中與停用。
- [ ] **操作** 從空白、已有資料、查無結果各走一次。檢查觸控、軟鍵盤、Esc、瀏覽器返回與關閉後的位置。分別核對取消、套用與復原。
- [ ] **輸入** 用長中文和無空格英文測試選單，確認全名、圖示、勾號與「使用中」可同時辨識，無須橫捲。數值欄位測試清空、貼上小數、跨界步進、Enter、失焦與整組停用。
- [ ] **共用元件** 挑選使用不同選項或插槽的呼叫端，核對模型值、事件次數、插槽內容、浮層位置與關閉順序。
- [ ] **資料** 用同一份經授權的測試資料比對修改前後的能力、傷害、匯出內容與存檔保護。確認預覽不改綁定，復原不覆蓋較新的操作。

### 如何更新準則

1. **跨頁決策**寫回對應章節，交代適用條件、玩家會看到的行為，並附一個代表性實作與可重現的驗收情境。同一條規則只維護一處，其他段落連回該節。
2. **單頁例外**在該頁的文件或實作旁說明原因。需要跨頁比對的案例收在下方，寫出起始條件、操作與預期結果。
3. **實作變動**時，對照共用樣式、元件和呼叫端，更新受影響的說明、範例與連結。更動標題前檢查其他文件的章節連結。測試紀錄與待辦事項留在當次變更說明。

## 手動驗收情境

[導覽與主題](#導覽與主題) · [查詢與清單](#查詢與清單) · [角色模擬](#角色模擬) · [計算與預覽](#計算與預覽) · [附魔模擬與附魔布偶](#附魔模擬與附魔布偶) · [載入、通知與確認](#載入通知與確認)

### 導覽與主題

- **導覽** 在[全站選單](../src/views/app/app-side-menu-content.vue)進入「裝備查詢」，收合「查詢」或整個側欄，確認標記移到「查詢」。視窗窄於 880px 時從抽屜切換夜間模式，抽屜應保持開啟。再開啟[設定](../src/views/app/app-settings/app-settings.vue)，抽屜應關閉，設定沿用夜間配色。備份與還原只在主頁提供操作，其他頁面保留限制說明。
- **背景** 在 390px 與 1366px 開啟[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)，確認日間淡藍在裝備選項前淡出，夜間頭像、對話與選項之間都是同一底色。切到角色模擬和裝備查詢確認頁底一致，返回首頁確認插畫仍保留。
- **技能詳情** 在[技能查詢](../src/views/Character/SkillQuery/index.vue)切換技能樹類別，開啟搜尋並用方向鍵選取技能。用 Enter 確認後切換詳情分頁，再從角色模擬開啟技能詳情，兩處浮層都應維持實底。

### 查詢與清單

- **搜尋與換頁** [裝備](../src/views/Items/ItemQuery/index.vue)、[鍛晶](../src/views/Items/CrystalQuery/index.vue)與[消耗品](../src/views/Items/ConsumableQuery/index.vue)共用 [QueryPage](../src/components/query/query-page.vue) 與 [QueryToolbar](../src/components/query/query-toolbar.vue)。切換類型、輸入名稱再清除文字，件數應即時更新，類型仍保留。捲到末列換頁，清單應回到開頭。
- **手動跳頁** 在裝備查詢和[裝備新增](../src/views/CharacterSimulator/character-equipment-append/character-equipment-append.vue)各輸入超過末頁的頁碼，確認都回到末頁。再清空頁碼並失焦，應保留原頁。
- **領域條件** 以「魔像鑄工」確認能查到關聯鍛晶，以「回復劑」確認能對照回復量、製作方式及配方。核對[類型篩選](../src/components/views/items/category-query.vue)的單項能力預覽與[裝備查詢](../src/views/Items/ItemQuery/item-query-search.vue)的多項能力、染色條件。
- **篩選與檢視** 在[托環查詢](../src/views/Registlet/RegistletQuery/index.vue)選關卡 10 後搜尋「修行者」，清除文字應保留關卡。切到「取得關卡」，列首顯示關卡，展開可讀到類別。
- **展開範圍** 在[特性查詢](../src/views/Items/TraitQuery/index.vue)搜尋「戰鬥」後[整頁展開](../src/components/query/query-expand-tool.vue)，收合一筆不影響其他項目。在[名詞清單](../src/views/GlossaryQuery/index.vue)搜尋「總傷害與最終傷害」，整頁展開只開主條目。展開再收合[相關名詞](../src/views/GlossaryQuery/glossary-tag-item.vue)「雷吉斯托環」，主條目與搜尋字應保留。

### 角色模擬

- **裝備與復原** 在[裝備庫](../src/views/CharacterSimulator/browse-equipments/browse-equipments-main-filters.vue)輸入名稱、套用標籤，預覽候選後取消。清除文字仍保留標籤，重設才回到欄位預設。再從裝備庫旁[直接卸下主手](../src/views/CharacterSimulator/character-equipment-fields/index.vue)並復原，核對主手、連動卸下的副手與[角色能力](../src/views/CharacterSimulator/character-stats/index.vue)。
- **連續換裝** 在 390px 與 1024px 寬的視窗中[連續更換裝備](../src/views/CharacterSimulator/character-equipment-fields/index.vue)三次。確認每次提交後欄位立即更新，沒有換裝通知。再從裝備庫旁直接卸下，確認[通知](#通知與復原)未遮住欄位切換列，並可復原。
- **工作區** 從[裝備清單](../src/views/CharacterSimulator/browse-equipments/equipment-browse-title.vue)分辨同名不同精鍊的裝備。在[進階編輯](../src/views/CharacterSimulator/character-equipment-details/character-equipment-details-float.vue)切換能力、鍛晶與特性，仍應能辨識正在編輯的裝備。開啟內層面板後依序按 Esc，先關面板，再離開工作區。
- **技能與料理** 在[技能樹](../src/views/CharacterSimulator/character-skill/character-skill-preview-tab/character-skill-tree-preview.vue)只改星石，切換圖與清單，核對技能等級、星石與步進。選看另一份料理配置但不套用，確認角色綁定不變。[料理等級](../src/views/CharacterSimulator/character-food/character-food-item.vue)從零調高時會嘗試選取，達選取上限時應提示，並能分辨等級與選取是否各自改變。
- **傷害分段** 修改[目標設定](../src/views/CharacterSimulator/character-damage/character-damage-settings.vue)，切回結果再返回設定，核對數值與分段。於[傷害分段](../src/views/CharacterSimulator/character-damage/character-damage-skill-result-item.vue)展開「其他增益」，搜尋並勾選[增益](../src/views/CharacterSimulator/character-damage/character-damage-buffs.vue)，勾選框應與標題首行對齊。展開「計算明細」再收合增益，明細應保持展開。重開增益後，搜尋字與選取仍保留。
- **存檔保護** 展開[刪除存檔](../src/views/CharacterSimulator/character-save/index.vue)區，計數到 10 才顯示刪除操作。收合再展開應重設計數，停用自動存檔時應有提示。檢查到按鈕顯示即可。

### 計算與預覽

- **[主線任務計算](../src/views/Quest/main-quest-calc.vue)** 切換開始／結束章節決定下次選取的端點，跳至章節只移動清單。以 Lv.200、50%、兩輪，起訖都選 9.9，勾選「深入中心」後，總經驗量應由 75,000,000 降為 50,000,000，章節分布仍為 100%。窄版底部與寬版右欄應一致。
- **[色彩煉成](../src/views/Items/ChromaticTransSimulator/chromatic-trans-main.vue)** 滑過或聚焦寶石只更新當步預覽，選用後才重算結果。依序選藍寶石、藍寶石、鑽石、珍珠、黑曜石，確認鑽石鎖定彩階 46 號後仍可加入灰階。切換[彩階表](../src/views/Items/ChromaticTransSimulator/chromatic-trans-color-table.vue)的 5 欄與 16 欄版面，最終顏色池皆為 2、3、4、5、46 號。
- **[傷害計算](../src/views/DamageCalculation/index.vue)的公式** 點[公式卡](../src/views/DamageCalculation/damage-calculation-formula.vue)「技能倍率」，應標記並捲到[編輯區](../src/views/DamageCalculation/damage-calculation-item.vue)。改為 150% 後公式卡同步顯示 150%。直接編輯「慣性加成」時，兩處標記應移到「慣性」。窄版確認運算符號與參數一起換行，可用「回到公式」查看選取項目。
- **[配置比較](../src/views/DamageCalculation/damage-calculation-compare.vue)** 另以預設配置設定 ATK 1000、暴擊率 0%、穩定率 80%、慣性加成與連擊倍率各 100%，切換基本與暴擊時公式，期望值都應為 900。複製配置並將 ATK 改為 1100，回到原配置勾選複本。切換三種結果模式後仍應保留複本，顯示期望值 990、增加 90（10%）。

### 附魔模擬與附魔布偶

兩頁共用[能力選擇器](../src/components/views/enchant/enchant-select-item.vue)、[角色與鍛造設定](../src/components/views/enchant/enchant-common-setting.vue)與[附魔結果](../src/components/views/enchant/enchant-result.vue)。驗收時比對同一份配置在對話、匯出與逐步編輯中的數值。

1. 在[附魔模擬](../src/views/Enchant/EnchantSimulator/index.vue)準備至少兩筆配置，切到第一筆。到[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)選主手武器、初始潛力 90 pt，輸入簡寫 `A14D3CD8%CD20C23`，讓布偶自動選取退潛。
2. 若有多組結果，先展開第二組，確認第一組仍是目前選項，再選取第二組並[匯出](../src/views/Enchant/EnchantDoll/enchant-doll-step-result.vue)。
3. 移至模擬器後應[選中新配置](../src/stores/views/enchant/index.ts)。比對每步剩餘潛力、六種素材耗量、單項成功率與期望成功率。遇到分次附時，另核對實際操作次數，清單一列可能包含多次操作。
4. 切換「潛力消耗／素材消耗」後，只有[各步驟](../src/views/Enchant/EnchantSimulator/enchant-step/index.vue)中每項能力旁的資訊改變。步驟與成功率應保持不變。

### 載入、通知與確認

- **頁面初始化** 在 320 × 568 與 768 × 375 限速進入角色模擬，展開清單並捲到末列。模擬技能資料失敗，確認重試與返回都能點按。另從裝備查詢離線切到尚未載入的[色彩煉成](../src/router/Items/index.ts)，確認列出語言資料，恢復連線後可重試。
- **操作等待** 讓兩項工作重疊，分別測試先結束較早與較晚開始的工作，確認剩餘工作仍有遮罩。模擬網站更新失敗，確認等待期間無法點擊下層設定，失敗後能讀到通知並繼續操作。
- **通知與復原** 在[傷害計算](../src/views/DamageCalculation/setup.ts)複製配置、移除複本並復原，核對名稱與目前選取。再連續送出四筆不同通知，開啟確認框超過 8 秒，取消後確認前三筆仍可操作，第四筆遞補後才開始計時。
- **確認與返回** 從主頁進入[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)，選主手武器後點重置。分別用取消、Esc、遮罩及瀏覽器返回退出，回答都應保留。第一次返回只關閉確認框，第二次才回主頁。另排入兩筆確認，依序取消與確認，結果應為 `false`、`true`。
