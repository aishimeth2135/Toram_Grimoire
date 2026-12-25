# 新版 UI/UX 設計準則

讓玩家在同一個畫面看清楚**正在操作什麼、目前生效的是什麼、下一步會改變什麼**。空間不足時，先收起低頻管理工具，保留辨識物件、判斷結果及取消操作所需的資訊。

| 這次要改什麼     | 從哪裡開始                                                        | 完成時要能回答                               |
| ---------------- | ----------------------------------------------------------------- | -------------------------------------------- |
| 角色模擬的舊介面 | [操作與狀態](#操作與狀態) → [角色模擬的交接點](#角色模擬的交接點) | 換了外觀後，原本能做的事是否仍能完成？       |
| 其他頁面         | [頁面與空間](#頁面與空間) → [跨頁導入示例](#跨頁導入示例)         | 這個頁面最重要的操作和結果能否一起看見？     |
| 多頁共用的元件   | [視覺基準](#視覺基準) → [共用元件的邊界](#共用元件的邊界)         | 哪些狀態由元件顯示，哪些決定要交給呼叫端？   |
| 載入、通知與確認 | [全站操作回饋](#全站操作回饋) → [驗收與維護](#驗收與維護)         | 玩家現在要等待、查看結果，還是決定是否執行？ |

本文的**準則**是後續設計與審查的依據。**現況**指連結中的實作，尺寸與專用行為只在標示的範圍內適用。**建議**供下一次遷移試用，尚未代表全站採用。[原提案](./character-simulator/README.md)保留原因與範例資料。核對既有行為時，以實際頁面、呼叫端與資料模型為準。

## 頁面與空間

### 先排一次完整操作

依序寫出「選對象 → 看現況 → 做選擇 → 看影響 → 完成或返回」。每步圈出玩家需要同時對照的資料，決定哪些並排、哪些延後展開。純查詢可以在看完結果時結束。

| 區域       | 準則                                                                                     | 角色模擬的例子                                                               |
| ---------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 頁首       | 留下目前對象、切換入口及跨區常用工具。避免重複頁名、圖示和摘要各占一列。                 | 名稱、等級、箭頭一起切換角色。窄版保留「能力」「傷害」。                     |
| 主工作區   | 先呈現目前物件與可操作內容。讓篩選貼著清單、步進貼著編輯區、影響說明貼著提交動作。       | 欄位 → 已裝備物件 → 裝備庫。精鍊、鍛晶與特性協助分辨同名裝備。               |
| 結果       | 常需反覆比對且能放得下時，讓結果常駐。需要獨立設定的工具另開面板。                       | 寬版右側顯示角色能力。傷害計算另開，關閉後繼續原操作。                       |
| 導覽與管理 | 跨頁目的地、頁內檢視、物件管理分層。次要入口收進「更多」或管理選單，仍要看得出所在位置。 | 「更多」內的分頁啟用時，「更多」也呈現選取狀態。配置改名、排序、刪除另展開。 |

### 依可用寬度調整

先做單欄，再扣除全站側欄、內距與工具欄，確認主要內容仍能讀完才加欄。長名稱讓列增高，保護單位、符號與按鈕。只有能從選單或詳情讀回全名的窄入口才截斷。技能樹、圖表與寬表格可局部橫捲，整頁不應左右滑動。

**現況**見[外框](../src/views/CharacterSimulator/index.vue)、[版面樣式](../src/views/CharacterSimulator/simulator.css)與[專案斷點](../src/tailwind.css)。判斷寬度時要分清楚量的是哪個容器。

| 量測對象                | 角色模擬的切換方式                                                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `.sim-book` 小於 1000px | 工作區上限 744px，左右各留 12px。底部固定四個目的地與「更多」，能力由頁首開啟。                                                          |
| `.sim-book` 達 1000px   | 八項側欄 150px，中間工作區彈性伸縮，能力欄 270–320px，欄距 16px。頁首增加已套用的技能、料理捷徑。                                        |
| 容器達 1150px           | [裝備頁](../src/views/CharacterSimulator/character-equipment-fields/index.vue)才把目前裝備和裝備庫並排。剛出現側欄時，中間仍可維持單欄。 |
| 視窗寬度                | 換裝比較在 760px 起並排。[傷害面板](../src/views/CharacterSimulator/character-damage/index.vue)在 800px 起顯示右側設定，較窄時切換分頁。 |

固定區域需預留安全區與內容尾端空間。捲到最後一列、打開軟鍵盤再收起，最後一個操作仍要能點到。切換寬度時，同一份結果只保留一個可操作入口或常駐區。

## 視覺基準

以紙面承載資料，櫻色標示操作與位置，淡金標示章節與焦點物件。清單靠對齊和淡線分列，避免每列再加外框、陰影或裝飾。

### 功能頁背景

功能頁（含角色模擬）在 [AppLayoutMain](../src/components/app-layout/app-layout-main.vue) 套用 `paper-theme`，由[共用版面樣式](../src/assets/css/component/app-layout.css)統一設定頁底。日間只在上緣露出淡藍色，由 38% 的 `--app-blue-10` 垂直漸淡，至 `10rem` 完全回到 `--app-haze`。夜間只用 `--app-haze` 純色，讓對話、選項和紙面之間的留白維持一致。

頁面不另加全頁漸層，也不在 `AppLayoutMain` 上覆寫底色。[首頁](../src/views/Home/courtyard-layout.vue)保留獨立插畫與配色。浮層套用 `paper-theme` 時只沿用文字樣式。

### 色彩依用途選擇

[全站色表](../src/assets/css/colors.css)是共用色值的唯一來源。[main.css](../src/assets/css/main.css)載入色表，[夜間設定](../src/stores/app/setting.ts)在根元素切換 `theme--night-mode`。紙面、技能詳情、浮層與圖表都能直接讀取 `--app-*`，不需要頁面另建一份配色。

| 用途                         | 共用變數                                                               | Tailwind 用法與界線                                                                                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 頁底、紙面                   | `--app-haze`、`--app-paper`                                            | 功能頁沿用共用頁底，局部底色用 `bg-haze`。輸入、樹圖、選單與面板內容用實底 `bg-paper`。                                                                                                      |
| 內文、輔助資訊、標題         | `--app-ink`、`--app-muted`、`--app-title`                              | 名稱與值用 `text-ink`，分類、單位與說明用 `text-muted`。`text-title` 預設同輔助色，[設定](../src/views/app/app-settings/app-settings.vue)會局部覆寫。                                        |
| 分隔、遮罩                   | `--app-line`、`--app-scrim`                                            | 淡線用 `border-line` 或 `divide-line`。面板遮罩用 `bg-scrim`，已含透明度。                                                                                                                   |
| 一般操作、目前位置           | `--app-primary-ink`、`--app-primary-10`、`--app-primary-70`            | `text-primary-ink` 配 `bg-primary-selected`。選取時用 `bg-primary-mark` 標示底線或菱形，也可搭配側線或勾號。                                                                                 |
| 主要動作                     | `--app-primary-solid`、`--app-primary-solid-hover`、`--app-on-primary` | 優先用 [`.paper-action.paper-action-primary`](../src/assets/css/component/paper.css)。自訂時用 `bg-primary-solid text-on-primary enabled:hover:bg-primary-solid-hover`，日夜都保持深底白字。 |
| 已生效、明確增益、損失或警告 | `--app-positive`、`--app-loss`                                         | `text-positive`、`text-loss` 搭配文字、勾號或正負號。數值方向不明時保留一般文字色。                                                                                                          |
| 章節與特殊物件               | `--app-gold`、`--app-gold-ink`、`--app-rule`                           | `text-gold` 用於章節星芒，`text-gold-ink` 用於小字序號，`border-rule` 用於淡金框。候選清單不逐列描金。                                                                                       |
| 檢視與步進模式               | `--app-tabs`、`--app-tab-ink`、`--app-adjust`                          | `bg-tabs` 搭配選中紙面，未選分頁文字由 `.paper-tabs` 套用 `--app-tab-ink`。步進模式用 `bg-adjust`，選中時用固定深底白字。                                                                    |

### 維護共用色

- 在 [colors.css](../src/assets/css/colors.css) 的 `:root` 定義日間和固定色，只在 `html.theme--night-mode` 覆寫隨主題改變的值。`white`、`black` 與數字色階會隨主題改變。固定櫻色底上的文字和圖示用 `text-on-primary`，避免夜間變成深色。
- 範本優先用完整的 Tailwind 類別，透明度可寫成 `border-rule/60`。需要新類別時，在 [tailwind.css](../src/tailwind.css) 的 [`@theme inline`](https://tailwindcss.com/docs/colors#referencing-other-variables) 依用途命名，例如 `--color-primary-ink: var(--app-primary-ink)`。數字色階保留在底層色表。保留 `--color-*: initial`。手寫 CSS 與程式直接讀 `--app-*`。只有 CSS 或圖表使用的色階無須加入 Tailwind。
- 淡色底用 `bg-primary-tint`，一般色塊用 `bg-primary-surface`，選取底色用 `bg-primary-selected`。外框用 `border-primary-line`，焦點用 `focus:border-primary-focus`。選取、展開、範圍的左側線分別用 `shadow-selected-edge`、`shadow-expanded-edge`、`shadow-range-edge`。
- 其他色系以 `tint` 表示底色、`accent` 表示強調、`ink` 表示文字。夜間文字與技能圖例共用對應的 `--app-*-ink`，圖表維持數字色階。裝備標籤用 `bg-label-red` 等完整類別，保留原有存檔色名。
- 刪除色階前，同時檢查 CSS、[裝備標籤的完整類別表](../src/views/CharacterSimulator/common/equipment-label-colors.ts)、[技能圖片匯出](../src/lib/Character/SkillBuild/utils.ts)與[傷害圖表](../src/views/CharacterSimulator/character-dashboard/character-dashboard-damage-charts.vue)。圖表依色系組合變數名，底色讀 30，線色日間讀 60、夜間讀 40。只搜尋完整變數名會漏掉這些用法。
- [首頁插畫配色](../src/views/Home/courtyard-layout.vue)等單一場景的色彩留在該元件。[染色資料](../src/lib/Items/Dye/DyeColors.ts)及其色票文字依實際顏色顯示，不隨日夜模式反轉。

日夜模式分別檢查文字、分隔、選取、停用和損失色。[紙面](../src/assets/css/component/paper.css)的 `--app-paper-alpha` 預設為 100%。支援背景模糊時，[角色模擬](../src/views/CharacterSimulator/simulator.css)的紙面與頁首採 85%，[首頁目錄的紙面](../src/views/Home/courtyard-layout.vue)採 88%。偏好降低透明度時維持實色。只調整底色透明度，文字、圖示和數值保持清晰。插畫未載入時仍要有底色。

### 字級、間距與形狀

- **閱讀**沿用[站內字型](../src/assets/css/font/font.css)和[字級設定](../src/tailwind.css)。內文以 `1rem` 為基準，輔助字約 14–15px，物件名稱可用 `text-lg`。現行 `.paper-title` 用 `1rem`、正常字重、星芒與細線分節，無須把每節放大成提案中的大標題。避免合成粗體與斜體。
- **間距**以 4px 為基準。圖文間隔約 4–8px，卡片內距與區塊間距約 12–16px。先縮裝飾和留白，再調整文字。一般紙面用 1px 淡框、14px 圓角與淺陰影。一般操作和搜尋框用 12px 圓角。
- **點按**主要控制項以至少 44px 高為目標，圖示也要有可點內距。一般 `.paper-action` 高度下限 44px，搜尋輸入 42px 加上下框。寬版技能步進列可縮至 36px，這是密集操作的局部例外。
- **圖示**操作沿用 `cy-icon` 與 `lucide:`。裝備、技能、鍛晶保留[遊戲圖示](../src/assets/images/)。欄位和重要動作保留文字，窄版先隱藏重複表意的圖示。所有介面文字沿用[語系檔](../src/locales/zh-TW/)，避免「點右上角」等位置描述。

## 操作與狀態

### 讓玩家知道何時生效

同一個決策區只強調一個下一步。主要動作用具體動詞，例如「更換主手」。取消與編輯用一般操作樣式。刪除與清空另放，說清楚影響對象以及能否復原。

| 情境                                                                                                                     | 畫面應表達什麼                                                                         | 判斷是否做對                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [切換配置](../src/views/CharacterSimulator/common/common-build-page.vue)                                                 | 正在使用時顯示勾號與「使用中」。選看另一份才顯示「套用」，並說明角色仍綁定哪一份。     | A 生效、選看 B 時，選單勾選 B，使用中標記仍在 A。套用才改綁定。預覽期間對 B 的編輯可能直接寫入 B，避免暗示關閉能撤銷所有編輯。 |
| [更換裝備](../src/views/CharacterSimulator/character-equipment-fields/index.vue)                                         | 點候選先預覽。若會卸下副手，提交前提示。若不相容，說明原因並停用更換。                 | 取消不換裝。確認後提供復原，連動卸下的副手也納入復原。若角色或裝備狀態已變，不能覆蓋較新的操作。                               |
| [調整技能](../src/views/CharacterSimulator/character-skill/character-skill-preview-tab/character-skill-tree-preview.vue) | 圖與清單共用選擇及數值。把等級／星石、正負、步進放在操作區附近。連動時先列受影響項目。 | 玩家能預知下一次點擊的模式。取消連動後原值不變，切換檢視無須重設步進。                                                         |
| [調整料理](../src/views/CharacterSimulator/character-food/character-food-item.vue)                                       | 同列呈現選取、效果與等級。整組停用、單項取消、等級為零分別表達。                       | 從零調高會嘗試選取。達上限時要看到提示，並能辨別等級和選取是否各自改變。                                                       |
| [刪除存檔](../src/views/CharacterSimulator/character-save/index.vue)                                                     | 與匯入、匯出分區，收合危險操作，列明後果。                                             | 保留計數到 10 才出現刪除、開合重設計數、停用自動存檔時的提示。這套門檻只屬於存檔流程。                                         |

### 清單、搜尋與數值

1. **先定位，再展開。** 搜尋框說明可查的對象，已套用的篩選可辨識、可清除。查閱詳情後回到原清單，保留查詢、篩選、選取與捲動位置。新增或移除後，若原項目消失，讓玩家能接著操作相鄰項目。
2. **比較時固定欄位意義。** [能力比較](../src/views/CharacterSimulator/character-stats/character-stat-compare.vue)預設只列有變動的項目，可切到「全部」或搜尋。名稱靠左，原值與帶符號的差值靠右，用 `tabular-nums` 對齊。以物理貫穿從 45% 變成 40% 為例，「原值」為 45%，「差值」為 −5%（下降 5 個百分點）。布林效果用有無及新增／消失表達。只有已知高低好壞的項目才加增益或損失色。
3. **空白狀態給出下一步。** 首次沒有資料時，說明缺什麼，直接提供「新增裝備」或「前往一覽」。有資料但查不到時，保留條件並提供清除入口。比較無變動時，提示可切到「全部」。尚在載入、載入失敗與功能不支援需分開說明，避免顯示成零或查無結果。
4. **密集輸入保留上下文。** 標籤、值、單位與加減在同一列，支援直輸時交代範圍。到邊界停用對應方向。分別檢查清空、貼上小數、跨界步進、Enter、失焦與整組停用。哪些值合法、是否連動選取，由功能決定。

### 勾選、單選與列內展開

多筆選取時，讓玩家能沿著同一欄掃讀選取狀態。清單保留紙面底色與原本文字對比，滑過才加淡底。技能圖示、名稱與等級放在一起，長名稱可以換行，`Lv.` 和數字保持在同一行。列尾留給設定等獨立操作。

- **多選**使用 [PaperChoice](../src/components/ui/form/paper-choice.vue)。選取時用 `--app-primary-solid` 實心方框，勾號圖示直接使用 `text-on-primary`。`text-white` 會隨[全站色階](../src/tailwind.css)切換，驗收時要分別看日夜模式下的勾號與底色。
- **單選**使用 [PaperRadio](../src/components/ui/form/paper-radio.vue)。外圈固定，選取時顯示實心圓點。兩個元件都由呼叫端傳入 `selected` 並處理點擊。整列已有點擊事件時，只在一處更新狀態。能否取消單選由頁面決定，例如[裝備管理](../src/views/CharacterSimulator/character-equipments-manage/character-equipments-manage.vue)的排序方式必選一項，移動目標則可再點一次取消。
- **選取後展開說明**時，替 `PaperChoice` 加上 `align-first-line`。勾選框與標題首行對齊，說明接在標題下方。以[傷害計算的增益選項](../src/views/CharacterSimulator/character-damage/character-damage-buffs.vue)驗收，勾選、取消後，框與標題在列內的位置應保持不變。
- **可同時展開的區塊**各自保留標題、淡框與內距。以[傷害分段](../src/views/CharacterSimulator/character-damage/character-damage-skill-result-item.vue)驗收，依序展開「其他增益」、展開「計算明細」、收合「其他增益」。每一步只顯示已展開區塊的標題。重新展開增益後，搜尋字與選取仍應保留。

### 自訂選擇器的入口與長名稱

- **入口按鈕**依序放置代表選擇對象的圖示、目前名稱與展開箭頭。用 `cy-icon` 搭配 `lucide:`，例如角色用 `user-round`、配置用 `layers`、技能樹用 `network`。保留兩端圖示和相鄰操作的空間。若展開後能讀回全名，入口名稱可單行顯示，超出時用省略號。
- **展開選單**可比入口寬。窄版若勾號和「使用中」把名稱擠到每行只剩幾個字，優先加寬選單，維持入口尺寸並預留視窗邊距。選項名稱可換行增高，讓玩家讀完整個名稱，同時看清選取與生效狀態。

**現況**的 [PaperSelect](../src/components/ui/form/paper-select.vue) 預設讓選單與入口同寬。[角色與配置選擇](../src/views/CharacterSimulator/common/common-build-page.vue) 透過 `menuClass` 將選單最小寬度設為 `min(24rem, 100vw - 24px)`。在 320px 視窗下，選單至少寬 296px。[技能樹選擇](../src/views/CharacterSimulator/character-skill/character-skill-preview-tab/character-skill-preview-tab.vue) 沿用預設寬度。

### 選擇適合的操作層

| 需要做的事                 | 選擇                                                                                                                                                      | 關閉或返回                                                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 看補充說明、改少量設定     | 列內展開。短選單貼近觸發處，限制在可用高度內。                                                                                                            | 關閉後仍看得到原項目。單選可選完關閉，連續篩選保留面板。                                                                                  |
| 看能力、比較候選、確認連動 | [PaperPanel](../src/components/ui/overlay/paper-panel.vue)窄版貼底，`sm` 起置中。最高 94dvh，寬版上限 980px。標題與操作列留在可視區，內容獨立捲動。       | 關閉、遮罩、Esc 與[路由返回](../src/components/ui/overlay/setup.ts)先退出當前層，不順便提交。若已即時寫入，用「關閉」避免讓人以為可取消。 |
| 多步編輯、長清單管理       | 參考[裝備進階編輯](../src/views/CharacterSimulator/character-equipment-details/character-equipment-details-float.vue)使用獨立工作區，保留對象和切換入口。 | 從預覽轉入編輯時先收起預覽，避免堆疊編輯層。退出後恢復原頁操作位置與捲動。                                                                |

### 全站操作回饋

**準則**先判斷操作是否已生效、玩家能否繼續操作。需要等待時說明正在準備的頁面或執行的工作。需要決定時，在生效前說明後果。已完成的操作若能安全復原，讓玩家繼續工作，並把復原入口放在結果旁。

| 情境                   | 元件與入口                                                                                                      | 玩家需要看見的資訊                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 進入頁面前準備資料     | [app-initialize](../src/views/app/app-initialize.vue) 配合 [initializePage](../src/shared/services/ViewInit.ts) | 目的頁、已完成項數、尚缺的資料。失敗時列出失敗項目與重試入口。                                                            |
| 在目前頁面等待工作完成 | [app-loading](../src/views/app/app-loading.vue) 配合 [useLoading](../src/shared/composables/Notify.ts)          | 具體工作名稱，例如「正在尋找退潛項目」。無法量測進度時用旋轉圖示。                                                        |
| 告知結果或操作限制     | [app-notify](../src/views/app/app-notify.vue) 配合 [useNotify](../src/shared/composables/Notify.ts)             | 操作對象、結果及可用的下一步，例如「已更新主手裝備」旁的「復原」。                                                        |
| 執行前需要一次決定     | [app-confirm](../src/views/app/app-confirm.vue) 配合 [useConfirm](../src/shared/composables/Confirm.ts)         | 操作名稱、影響對象、能否復原及取消入口。需要比較或編輯時沿用 [PaperPanel](../src/components/ui/overlay/paper-panel.vue)。 |

**共用外觀** 四者沿用 `.paper-theme` 與 `.paper-surface`，文字放在實底紙面上。保留原頁背景時用 `bg-scrim`，通知不加遮罩。兩種載入畫面共用[魔法書圖示](../src/views/app/app-initialize-logo.vue)，降低動態效果時仍能從文字和圖示辨識狀態。

**現況** [App.vue](../src/App.vue) 統一管理顯示順序，由上至下為初始化、操作載入、確認框、通知。阻擋操作時，底下的頁面、選單和彈窗都不能收到點擊。等待期間暫緩顯示確認框，等待或確認期間隱藏通知並暫停計時。以下時間與筆數為目前實作值。

#### 換頁與操作等待

全站語系就緒前也使用同一個初始化面板。進入頁面時由[路由](../src/router/utils.ts)選擇載入模式，延遲顯示面板時仍須防止重複操作。

| 模式       | 使用情境                                                      | 顯示方式                                                                                                                                                                                |
| ---------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `blocking` | 預設模式，例如首次進入角色模擬                                | [初始化背景](../src/views/app/app-initialize.vue)沿用[功能頁背景](#功能頁背景)，紙面置中。最多列四筆未完成項目，可展開全部。等候 3 秒才提示初次載入可能較久，短螢幕優先收起裝飾與提示。 |
| `deferred` | 同分類換頁，例如裝備切到鍛晶                                  | 資料與語系齊全時略過。否則等待 250ms 才顯示精簡面板，只列一筆未完成項目。失敗時立即顯示錯誤。                                                                                           |
| `silent`   | [文章模板](../src/router/Book/index.ts)背景預載角色能力與裝備 | 預載本身不顯示遮罩。頁面語系另行初始化。                                                                                                                                                |

- **進度與失敗**以[資料初始化完成](../src/stores/app/datas/index.ts)為計數時點。頁面需要的語系合計一項，例如[角色模擬](../src/router/Character/index.ts)有 11 項遊戲資料及 1 項語言資料。資料就緒且路由完成後才收起面板。失敗時清單獨立捲動，「重新載入」留在可視區。只有[初始化流程](../src/shared/services/ViewInit.ts)提供取消處理時才顯示「返回首頁」，目前用於所需的技能資料尚未載入時。
- **頁內工作**呼叫 `const finish = loading.show(text)` 後立即阻止重複操作，持續 200ms 才顯示面板。每項工作在自己的 `finally` 呼叫 `finish()`，成功、失敗或提前返回都要收尾。[工作重疊](../src/stores/app/loading.ts)時顯示最近開始且尚未完成的工作，全部結束後才解除遮罩。參考[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)與[網站更新](../src/views/app/app-settings/app-settings.vue)。

#### 通知與復原

- **位置與辨識** 窄版在頁面上方置中，避開底部導覽與提交按鈕。[視窗達 `wd`](../src/tailwind.css) 後移到右下方，預留安全區。一般、成功、警告、錯誤分別使用 `notify()`、`notify.success()`、`notify.warning()`、`notify.error()`。用圖示與語意色區分，正文維持 `text-ink`。長名稱可換行，關閉與復原按鈕至少 44px 高。
- **顯示時間** [通知佇列](../src/stores/app/notify.ts)最多同時顯示三筆，排隊和瀏覽器分頁隱藏時不計時。一般與成功 4 秒、警告 6 秒、錯誤或附操作的通知 8 秒。相同 `id` 合併次數，每次增加 1 秒，剩餘時間最多 8 秒。需要玩家讀完的[自動存檔錯誤](../src/shared/composables/AutoSave.ts)用 `persistent: true` 保留到手動關閉。
- **復原條件** 用 `notify.undo()` 提供復原。呼叫端負責保存原值、檢查對象和連動狀態，例如[換裝](../src/views/CharacterSimulator/character-equipment-fields/index.vue)要確認副手仍能還原。`onUndo` 回傳 `false` 時保留通知並說明原因，可用 `failureMessage` 指明限制。一般通知動作回傳 `false` 或設定 `dismissOnClick: false` 也會保留通知，實際移除時才呼叫 `onDismiss`。

#### 確認與取消

- **文案與版面** 簡短詢問可用 `confirm(message)`。移除、刪除或重置時使用 `variant: 'danger'`，以 `title` 說明操作、`message` 指明對象與後果、`confirmText` 標示具體動詞。取消在左，主要動作在右。長內容在紙面內捲動，操作列保持可見。參考[移除附魔配置](../src/views/Enchant/EnchantSimulator/index.vue)與[刪除傷害自訂項目](../src/views/DamageCalculation/damage-calculation-item.vue)。
- **生效時機** [確認要求](../src/stores/app/confirm.ts)依序顯示，呼叫端只在 `await confirm(...)` 回傳 `true` 後提交。取消按鈕、Esc、在遮罩上按下並放開、[路由返回](../src/router/index.ts)都要讓當前要求回傳 `false`，且只處理一次。返回先關閉確認框，保留原頁和[下層面板](../src/components/ui/overlay/setup.ts)。

## 角色模擬的交接點

已遷移的流程可作為實作參考。遇到仍混用新舊樣式的介面時，先記下要保留的行為，再改外觀。

| 現況                                                                                                                                                                                                                                                                                                                                               | 可沿用的做法或建議                                                                                                                                                                         | 回歸情境                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| [裝備庫篩選](../src/views/CharacterSimulator/browse-equipments/browse-equipments-main-filters.vue)、[資料庫新增](../src/views/CharacterSimulator/character-equipment-append/character-equipment-append.vue)與[角色能力](../src/views/CharacterSimulator/character-stats/index.vue)共用 [PaperSearch](../src/components/ui/form/paper-search.vue)。 | 清除只更新搜尋字並回到輸入框。裝備庫採單一虛擬清單，類型與標籤使用 [PaperMenu](../src/components/ui/overlay/paper-menu.vue)。                                                              | 輸入名稱、套用標籤、看候選、取消。清除文字仍保留標籤，重設搜尋與篩選才回到欄位預設。 |
| [進階編輯](../src/views/CharacterSimulator/character-equipment-details/character-equipment-details-float.vue)、[管理裝備](../src/views/CharacterSimulator/character-equipments-manage/character-equipments-manage.vue)與資料庫新增共用 [PaperWorkspace](../src/components/ui/overlay/paper-workspace.vue)。                                        | 長操作獨立全高，保留標題與關閉入口。編輯頁用「裝備中／全部」切換來源。[清單列](../src/views/CharacterSimulator/browse-equipments/equipment-browse-title.vue)保留名稱、精鍊、基本值和標籤。 | 同名不同精鍊能分辨。切換能力、鍛晶、特性後仍知道正在改哪件裝備。                     |
| [傷害面板](../src/views/CharacterSimulator/character-damage/index.vue)的[目標設定](../src/views/CharacterSimulator/character-damage/character-damage-settings.vue)與技能設定共用 [PaperNumberField](../src/components/ui/form/paper-number-field.vue)。                                                                                            | 同列顯示標籤、範圍、數值與單位。沿用 `cy-input-counter` 的更新時機與限制。結果與設定各自捲動，分段旁展開增益與計算明細。                                                                   | 改一項目標設定，切回結果，再返回設定。確認數值、選項、分段與結果一致。               |

## 跨頁導入示例

**建議**先沿用頁面既有入口和資料流，移植閱讀順序與狀態表達。只有真的需要反覆切換多個工作區，才考慮角色模擬的常駐導覽。裝備金框和八項側欄均屬頁面選擇。

- **[全站選單](../src/views/app/app-side-menu-content.vue)與[設定](../src/views/app/app-settings/app-settings.vue)** 共用紙面主題。選單邊緣沿用首頁的[金色角飾](../src/components/ui/paper-corner.vue)，櫻色底與菱形標示目前頁面。從「裝備查詢」收合「查詢」或整個側欄，標記應移到「查詢」。視窗寬度小於 880px 時，從抽屜底部切換夜間模式，抽屜應保持開啟。接著開啟設定，抽屜應關閉，設定應沿用夜間配色。主頁與關於頁可從頁尾切換夜間模式。備份與還原只在主頁提供操作，其他頁面保留限制說明。
- **[裝備查詢](../src/views/Items/ItemQuery/index.vue)、[鍛晶查詢](../src/views/Items/CrystalQuery/index.vue)與[消耗品查詢](../src/views/Items/ConsumableQuery/index.vue)** 共用[查詢清單與分頁](../src/components/query/query-page.vue)和[單列底部工具列](../src/components/query/query-toolbar.vue)。模式選單向上展開，篩選即時更新件數。驗收時切換類型、輸入名稱再清除文字，確認篩選仍保留。捲到末列換頁後應回到清單開頭。
- **[鍛晶與消耗品的類型篩選](../src/components/views/items/category-query.vue)** 共用單項能力查詢、能力預覽及整頁展開。鍛晶另比對強化關係，裝備保留[多項能力與染色查詢](../src/views/Items/ItemQuery/item-query-search.vue)。以「魔像鑄工」確認能查到關聯鍛晶，以「回復劑」確認能對照回復量、製作方式及配方。
- **[托環查詢](../src/views/Registlet/RegistletQuery/index.vue)與[特性查詢](../src/views/Items/TraitQuery/index.vue)** 和鍛晶、消耗品共用[可展開的清單列](../src/components/query/query-row.vue)與[整頁展開按鈕](../src/components/query/query-expand-tool.vue)。只有一種檢視時省略模式選單。托環選取關卡 10 後搜尋「修行者」，清除文字應保留關卡篩選。切換到「取得關卡」後，列首顯示關卡，展開可讀到類別。特性搜尋「戰鬥」後整頁展開，單獨收合一筆應保留其他項目的說明。
- **[名詞清單](../src/views/GlossaryQuery/index.vue)** 搜尋名稱、分類和正文。整頁展開只開啟主條目，[相關名詞](../src/views/GlossaryQuery/glossary-tag-item.vue)可逐筆展開。搜尋「總傷害與最終傷害」，展開再收合「雷吉斯托環」後，主條目與搜尋字應保留。
- **[主線任務計算](../src/views/Quest/main-quest-calc.vue)** 在窄版底部、寬版右欄顯示同一份結果。切換開始／結束章節決定下一次選取的端點，跳至章節只移動清單。以 Lv.200、50%、兩輪，起訖都選 9.9，勾選「深入中心」後確認總經驗量由 75,000,000 降為 50,000,000，章節分布仍為 100%。
- **[色彩煉成](../src/views/Items/ChromaticTransSimulator/chromatic-trans-main.vue)** 在頁首切換五個步驟，滑過寶石或移入焦點只更新當步預覽，選用後才重算最終結果。內容區達 820px 時，預覽與結果常駐右欄。較窄時結果留在底部，預覽可展開。[彩階表](../src/views/Items/ChromaticTransSimulator/chromatic-trans-color-table.vue)依自身可用寬度排列，未滿 420px 時用 5 欄 16 列，達 420px 改用 16 欄 5 列。依序選擇藍寶石、藍寶石、鑽石、珍珠、黑曜石，確認鑽石鎖定彩階 46 號後仍可加入灰階，切換版面前後的最終顏色池皆為 2、3、4、5、46 號。
- **[獨立傷害計算](../src/views/DamageCalculation/index.vue)** 的[公式卡](../src/views/DamageCalculation/damage-calculation-formula.vue)讓運算符號和參數一起換行。點「技能倍率」會標記並捲至[編輯區](../src/views/DamageCalculation/damage-calculation-item.vue)，改成 150% 後，公式卡也應顯示 150%。直接編輯「慣性加成」時，兩處標記應移到「慣性」。公式卡放不下時可用「回到公式」查看選取項目。內容區達 900px 時結果常駐右欄，較窄時從底部摘要展開。另以預設配置設定 ATK 1000、暴擊率 0%、穩定率 80%、慣性加成與連擊倍率各 100%，切換基本與暴擊時公式，期望值都應為 900。複製配置並將 ATK 改成 1100，回到原配置，勾選複本。切換三種結果模式後，[配置比較](../src/views/DamageCalculation/damage-calculation-compare.vue)仍應保留複本，顯示期望值 990、增加 90（10%）。

### 附魔模擬與附魔布偶

兩頁共用[能力選擇器](../src/components/views/enchant/enchant-select-item.vue)、[角色與鍛造設定](../src/components/views/enchant/enchant-common-setting.vue)和[附魔結果](../src/components/views/enchant/enchant-result.vue)。結果放在哪裡，取決於玩家要反覆調整步驟，還是依序回答問題。

- **[附魔模擬](../src/views/Enchant/EnchantSimulator/index.vue)** 把目前配置、裝備類型和初始潛力放在步驟上方，改名、複製、匯入、匯出與刪除收進管理選單。每個[步驟](../src/views/Enchant/EnchantSimulator/enchant-step/index.vue)就近顯示剩餘潛力。內容區達 860px 時，結果常駐右欄，較窄時在底部顯示單項成功率，展開可看完整結果。切換「潛力消耗／素材消耗」只改變各能力旁的資訊，步驟與成功率應保持不變。
- **[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)** 保留單欄[對話佈局](../src/views/Enchant/EnchantDoll/enchant-doll-step-wrapper.vue)。布偶靠左提問，玩家靠右回答，送出後捲到下一題。點先前的回答可回到該題。結果接在對話末尾，方便對照前面的選擇。[候選結果](../src/views/Enchant/EnchantDoll/enchant-doll-result-item.vue)的箭頭只展開明細，單選才切換要匯出的配置。

**跨頁驗收**

1. 在模擬器準備至少兩筆配置，切到第一筆。到布偶選主手武器、初始潛力 90 pt，輸入簡寫 `A14D3CD8%CD20C23`，讓布偶自動選取退潛。
2. 若有多組結果，先展開第二組，確認第一組仍是目前選項，再選取第二組並[匯出](../src/views/Enchant/EnchantDoll/enchant-doll-step-result.vue)。
3. 移至模擬器後應[選中新配置](../src/stores/views/enchant/index.ts)。比對每步剩餘潛力、六種素材耗量、單項成功率與期望成功率。遇到分次附時，另核對實際操作次數，清單一列可能包含多次操作。

## 共用元件的邊界

先看[全域註冊](../src/app/registGlobalComponents.ts)、[既有互動規格](./reka-ui-migration.md)與實際呼叫端。只差外觀時，優先沿用元件與事件。多頁需要相同表現時，將穩定的色彩用途、尺寸或狀態移到共用層。頁面保留資料選擇、遊戲規則、路由與提交時機。

| 元件                                                                                                                                                         | 可共用的外觀與互動                                                                               | 遷移時保留                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| [按鈕](../src/assets/css/component/button.css)、[勾選](../src/components/ui/form/paper-choice.vue)、[開關](../src/components/ui/button/cy-button-toggle.vue) | 主次層級、圖文間距、一般、滑過、焦點、按下、選取與停用狀態。勾選代表加入集合，開關代表啟用效果。 | 開關使用 `v-model:selected`。勾選傳入 `selected`，由呼叫端處理 `@click`。一次點擊只造成一次狀態改變。                                                |
| [分頁](../src/components/ui/tabs/cy-tabs.vue)、[選單](../src/components/ui/overlay/cy-options.vue)                                                           | 少量同級檢視並列，項目多或名稱長時改選單。選取標記與額外狀態可同時出現。                         | 保留分頁值與方向、選項 ID 與原值、增加項目及自訂插槽。頁面決定選取是否等於套用。                                                                     |
| [共用計數器](../src/components/ui/form/cy-input-counter.vue)與[PaperCounter](../src/components/ui/form/paper-counter.vue)                                    | 可共用整列外框、數字對齊與加減的點按範圍。                                                       | 前者有 `range`、單位、極值按鈕，`setValue` 對缺值以 0 起算再限制範圍。後者用 `min/max`，直輸留空時回填原值。先確認各頁預期，不能只因長相相近就互換。 |
| [彈窗](../src/components/ui/overlay/cy-modal.vue)與 [PaperPanel](../src/components/ui/overlay/paper-panel.vue)                                               | 共用紙面、標題、捲動區、底部操作與安全區。                                                       | 前者有 `update:visible`、`close` 和 footer 插槽，後者由呼叫端處理 `close` 與 `actions`。保留各自關閉順序，檢查內層選單與返回鍵。                     |
| [查詢清單列](../src/components/query/query-row.vue)與[一般清單列](../src/components/ui/cy-list-item.vue)                                                     | 名稱和摘要保留換行空間，以淡線分隔內容。                                                         | 查詢頁控制展開狀態。一般列透過 `selected` 顯示選取，純展示時傳入 `pure`。                                                                            |
| [分頁控制](../src/components/ui/paper-pagination.vue)                                                                                                        | 道具查詢與裝備新增共用首尾頁、上一頁、下一頁及手動跳頁。                                         | 以 `v-model:value` 同步頁碼。頁碼變更後才發出 `changed`，是否捲到清單頂端由頁面決定。                                                                |

### 共用元件放在哪裡

- [ui](../src/components/ui/) 放通用控制項。表單與選擇器放在 [form](../src/components/ui/form/)，選單、面板與全高工作區放在 [overlay](../src/components/ui/overlay/)。使用 `Paper*` 元件時直接匯入。新增全域元件時，同步更新[註冊](../src/app/registGlobalComponents.ts)與[型別宣告](../src/components.d.ts)。
- [app-layout](../src/components/app-layout/) 放全站版面與共用導覽控制項。[query](../src/components/query/) 放可跨資料類型使用的查詢頁、工具列與清單列。搜尋條件與要顯示的資料由呼叫端決定。
- [components/views](../src/components/views/) 依遊戲領域分組，例如[技能樹](../src/components/views/skill/skill-tree-diagram.vue)、[道具查詢](../src/components/views/items/category-query.vue)和[附魔結果](../src/components/views/enchant/enchant-result.vue)。只供單一頁面使用的流程留在該頁，例如[角色模擬配置管理](../src/views/CharacterSimulator/common/common-build-page.vue)。共用元件不從頁面匯入元件或狀態。
- [全站入口](../src/main.ts)統一載入 [全站樣式](../src/assets/css/main.css)和[共用紙面元件樣式](../src/assets/css/component/paper.css)。共用紙面樣式以 `paper-` 開頭，頁面與浮層用 `.paper-theme` 套用文字基準。`sim-` 只用於[角色模擬專用樣式](../src/views/CharacterSimulator/simulator.css)，例如 `.sim-theme` 搭配 `.paper-theme` 調整局部透明度。
- 一般紙面用 `.paper-surface`，沿用主題透明度與陰影。[浮層選單](../src/components/ui/overlay/paper-menu.vue)與[技能卡片](../src/components/views/skill/branch/layouts/skill-branch-layout-normal.vue)需要實底時用 `.paper-frame`，保留同樣的細框與圓角，陰影由呼叫端決定。章節標題用 `.paper-title` 搭配 `.paper-rule`。
- 一般按鈕用 `.paper-action`，主要動作再加 `.paper-action-primary`。分頁用 `.paper-tabs` 包住按鈕，選中時在按鈕加 `.active`。[CyTabs](../src/components/ui/tabs/cy-tabs.vue) 預設套用相同外觀，由 `data-state` 表示選取。使用 `plain` 時保留自訂版面。
- 搜尋、改名與數值輸入的外框用 `.paper-field`，共用焦點框色、輸入文字色與透明輸入底色。[數值欄位](../src/components/ui/form/paper-number-input.vue)保留單位與加減按鈕的空間。

**跨頁驗收** 在技能查詢切換技能樹類別、開啟搜尋並用方向鍵選取技能。用 Enter 確認後切換技能詳情分頁，再從角色模擬開啟技能詳情，檢查浮層維持實底。另在裝備查詢和裝備新增工作區各輸入一次超過末頁的頁碼，確認都回到末頁。再清空頁碼並失焦，應保留原頁。從裝備編輯開啟面板，依序按 Esc，確認先關面板再離開工作區。切換日夜模式後，在設定與附魔兩處確認選取、輸入和停用狀態仍能辨認。

## 驗收與維護

依改動勾選相關項目，記錄實測頁面、資料狀態與結果。未測項目另列，避免把規格當成驗證紀錄。

- [ ] **版面**看 320、390、430、768、1024、1366px，另看實際切換點兩側。打開及收合全站側欄，確認長名稱、負值、百分比、末列與固定操作都能讀取或點按。
- [ ] **自訂選擇器**用長中文名稱與不含空格的英文名稱測試。確認入口圖示與箭頭完整，展開後全名、勾號與「使用中」可同時看清，選單不超出視窗，也不需橫捲。
- [ ] **外觀**看日間、夜間、降低透明度、背景或字型失效。移開滑鼠後仍看得出目前位置、已選、使用中與停用。
- [ ] **功能頁背景**在 390px 與 1366px 開啟[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)，確認日間淡藍在裝備選項前淡出，夜間頭像、對話與選項之間都是同一底色。切到角色模擬和裝備查詢確認頁底一致，返回首頁確認插畫仍保留。
- [ ] **操作**從空白、已有資料、查無結果各走一次。測試觸控、軟鍵盤、Esc、瀏覽器返回與關閉後的位置。取消、套用、復原分別核對。
- [ ] **資料**用同一份經授權的測試資料比對改前改後。角色模擬可走「換弓後復原」「只改星石」「換料理配置但不套用」。涉及計算或存檔時，核對能力、傷害、匯出內容及既有保護措施。
- [ ] **共用元件**在改版頁與仍用原樣式的呼叫端各走一次。確認模型值、事件次數、插槽、浮層位置與原操作相符。
- [ ] **頁面初始化**在 320 × 568 與 768 × 375 限速進入角色模擬，展開清單並捲到末列。模擬技能資料失敗，確認重試與返回都能點按。另從裝備查詢離線切到尚未載入的[色彩煉成](../src/router/Items/index.ts)，確認列出語言資料，恢復連線後可重試。
- [ ] **操作等待**讓兩項工作重疊，分別測試先結束較早與較晚開始的工作，確認剩餘工作仍有遮罩。模擬網站更新失敗，確認等待期間無法點擊下層設定，失敗後能讀到通知並繼續操作。
- [ ] **通知與復原**在[傷害計算](../src/views/DamageCalculation/setup.ts)複製配置、移除複本並復原，核對名稱與目前選取。再連續送出四筆不同通知，開啟確認框超過 8 秒，取消後確認前三筆仍可操作，第四筆遞補後才開始計時。
- [ ] **確認與返回**從主頁進入[附魔布偶](../src/views/Enchant/EnchantDoll/index.vue)，選主手武器後點重置。分別用取消、Esc、遮罩及瀏覽器返回退出，回答都應保留。第一次返回只關閉確認框，第二次才回主頁。另排入兩筆確認，依序取消與確認，結果應為 `false`、`true`。

維護時，把跨頁都適用的決策寫回對應小節，附一個實作連結與可重現的驗收情境。只適用單頁的例外，記在該頁並寫明原因。完成遷移後移除過時的交接項目，改連到可沿用的實作。色值以樣式檔維護，原提案保留歷史脈絡。
