// Standalone interaction study. Only the illustrated examples below are changed.

const pages = {
  basic: ['角色設定', 'user-round'],
  dashboard: ['總覽', 'layout-dashboard'],
  equipment: ['裝備', 'swords'],
  skill: ['技能', 'wand-sparkles'],
  food: ['料理', 'soup'],
  registlet: ['雷吉斯托環', 'gem'],
  consumables: ['消耗品', 'flask-round'],
  save: ['存檔', 'save'],
}

const slots = ['主手', '副手', '身體', '追加', '特殊', '時裝 1', '時裝 2', '時裝 3']

const gear = [
  // 欄位、圖示、名稱、類型、精鍊、ATK / DEF、穩定度、能力摘要、鍛晶、角色 ATK 示意值
  [
    0,
    'bow',
    '11周年獵弓VI',
    '弓',
    'S',
    439,
    60,
    [
      'ATK +10%',
      'DEX +11%',
      '暴擊率 +20',
      '暴擊傷害 +21',
      '暴擊傷害 +10%',
      '迴避 -14',
      'DEF -32%',
      'MDEF -11%',
      '物理貫穿 +5%',
      '攻擊速度 +150',
    ],
    ['爆山', '真‧魔晶獸'],
    10013,
  ],
  [
    0,
    'bow',
    '6周年獵弓VI',
    '弓',
    'S',
    235,
    60,
    [
      'ATK +10%',
      'DEX +10%',
      '暴擊率 +21',
      '暴擊傷害 +20',
      '遠距離威力 +2%',
      '命中 +10',
      '迴避 -8',
      'DEF -20%',
    ],
    ['爆山'],
    9320,
  ],
  [
    0,
    'one-hand-sword',
    '明晰薔薇・原型',
    '單手劍',
    'C',
    291,
    80,
    ['ATK +8%', 'STR +9%', '暴擊率 +22', '暴擊傷害 +19'],
    [],
    8351,
  ],
  [
    0,
    'two-hand-sword',
    '傭兵雙手劍',
    '雙手劍',
    'S',
    572,
    70,
    ['ATK +10%', 'STR +10%', '暴擊率 +20', '暴擊傷害 +21'],
    ['爆山'],
    9543,
  ],
  [0, 'katana', '10周年寶刀VI', '拔刀劍', 'S', 254, 70, ['ATK +10%', 'DEX +10%'], [], 8640],
  [0, 'halberd', '6周年槍', '旋風槍', 'S', 605, 60, ['ATK +10%', 'STR +10%'], [], 9280],
  [1, 'katana', '自訂拔刀劍', '拔刀劍', 'S', 254, 70, ['DEX +9%', '暴擊傷害 +20'], []],
  [1, 'arrow', '風之箭', '箭矢', '', 33, 20, ['風屬性'], []],
  [2, 'body-normal', '輕羽外衣', '身體防具', 'S', 198, 0, ['ATK +10%', '暴擊傷害 +20'], []],
  [3, 'additional', '星詠帽', '追加裝備', 'B', 95, 0, ['物理貫穿 +10%'], []],
  [4, 'special', '旅人護符', '特殊裝備', '', 12, 0, ['MP上限 +300'], []],
  [5, 'avatar', '櫻色羽織', '時裝', '', 0, 0, ['DEX +2%'], []],
  [6, 'avatar', '春日下裝', '時裝', '', 0, 0, ['ATK +1%'], []],
  [7, 'avatar', '花瓣髮飾', '時裝', '', 0, 0, ['HP上限 +300'], []],
]

const buildNames = {
  skill: ['弓術・物理', '弓術・生存'],
  food: ['日常料理', '練級料理'],
  registlet: ['常用托環', '備用托環'],
  consumables: ['討伐補給', '日常補給'],
}

const foodNames = ['MP上限', '武器ATK', '攻擊MP回復', '暴擊率', 'HP上限', 'DEX', 'STR']

const supports = {
  registlet: [
    ['無之架式', '不使用連擊發動技能時提高傷害'],
    ['威力射・強化', '強化威力射'],
    ['緊急回復', '回復相關效果'],
  ],
  consumables: [
    ['強身藥II', 'HP上限 +1000'],
    ['魔力藥II', 'MP上限 +200'],
    ['神速魔壺', '攻擊速度 +1000'],
  ],
}

function createBuild(index) {
  return {
    enabled: true,
    skills: index
      ? [5, 5, 1, 0, 0, 5, 1, 0, 0, 10]
      : [10, 5, 10, 5, 10, 5, 5, 5, 10, 10, 1, 10, 10, 10, 0, 0, 5, 0, 0, 0, 1],
    gems: [],
    effects: new Set([0, 2, 9, 11]),
    foods: index ? [0, 0, 0, 0, 8, 9, 9] : [10, 10, 10, 10, 0, 0, 0],
    chosen: index ? [4, 5, 6] : [0, 1, 2, 3],
    added: index ? [1] : [0, 1],
    active: index ? [1] : [0],
    levels: [5, 1, 1],
  }
}

function character(name, values, weapon) {
  return {
    name,
    values,
    equipped: [weapon, 6, 8, 9, 10, 11, 12, 13],
    personal: '無',
    builds: Object.fromEntries(
      Object.keys(buildNames).map(key => [
        key,
        { applied: 0, selected: 0, options: [createBuild(0), createBuild(1)] },
      ])
    ),
  }
}

const players = [
  character('花澄', [325, 327, 510, 2, 1, 1, 1], 0),
  character('月白', [300, 286, 480, 1, 1, 1, 1], 1),
]

let player = players[0]

const firstView = new URLSearchParams(location.search).get('view')

let page,
  slot = 0,
  query = '',
  filterOnly = false,
  treeView = true,
  fitTree =
    firstView === 'tree' || matchMedia('(max-width: 640px) and (max-height: 740px)').matches,
  selectedNode = 1,
  skillTab = 0,
  library = false

let step = 1,
  starGem = false,
  sign = 1,
  comparisonItem = null,
  pendingLevels = null,
  undo = null,
  timer

const dialog = document.querySelector('dialog')

const main = document.querySelector('main')

const toast = document.querySelector('#toast')

const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24">${window.lucide[name]}</svg>`

const glyph = item => `<img src="../src/assets/images/character/equipment/${item[1]}.png" alt="">`

const skillIcon = id =>
  `<img class="skill-icon" src="../src/assets/images/skill-icons/stc_0/st_1/si_${id}.png" alt="">`

const btn = (action, content, style = '', title = '') =>
  `<button type="button" class="${style}" data-act="${action}" title="${title}">${content}</button>`

const actionIcon = (action, name, title) => btn(action, icon(name, 19), 'square', title)

const heading = (name, extra = '') =>
  `<h2><i class="spark"></i>${name}<span class="rule"></span>${extra}</h2>`

const tabBar = (options, current, cmd) =>
  `<div class="tabs">${options.map((text, index) => btn(cmd + ':' + index, text, current === index ? 'active' : '')).join('')}</div>`

const check = yes =>
  `<span class="check ${yes ? 'checked' : ''}">${yes ? icon('check', 16) : ''}</span>`

const number = amount => amount.toLocaleString('en-US')

const signed = amount => (amount > 0 ? '+' : '') + number(amount)

const book = () => player.builds[page]

const build = () => book().options[book().selected]

const worn = (index = slot) => gear[player.equipped[index]]

const atk = () => worn(0)[9]

function navigation() {
  const activeIndex = Object.keys(pages).indexOf(page)
  const link = ([id, [label, name]], index) =>
    `<a href="#${id}" class="${index === activeIndex ? 'active ' : ''}${index > 3 ? 'wide' : ''}">${icon(name, 22)}<span>${label}</span></a>`
  const shortcuts = ['skill', 'food']
    .map(key =>
      btn(
        'page:' + key,
        icon(pages[key][1], 17) + buildNames[key][player.builds[key].applied],
        'wide quick'
      )
    )
    .join('')
  document.querySelector('header').innerHTML = `
  <div class="cover">
    ${btn('players', '<span class="portrait">' + icon('user-round', 20) + '</span><span class="name">' + player.name + '</span><span class="level">Lv. ' + player.values[0] + '</span>' + icon('chevron-down', 16), 'player', '切換角色')}
    <div class="wide bindings">${shortcuts}</div>
    <div class="tools">
      ${btn('about', icon('info', 17) + '範本說明', 'wide light')}
      ${btn('stats', icon('contact-round', 18) + '能力', 'compact')}
      ${btn('damage', icon('calculator', 18) + '傷害<span class="wide">計算</span>', 'damage-open')}
    </div>
  </div>`

  document.querySelector('nav').innerHTML =
    Object.entries(pages).map(link).join('') +
    btn(
      'more',
      icon('layout-grid', 22) + '<span>更多</span>',
      'compact ' + (activeIndex > 3 ? 'active' : '')
    )
}

function itemName(item) {
  return item[2] + (item[4] ? ` <span class="refine">+${item[4]}</span>` : '')
}

function props(item) {
  return `<div class="effects">${item[7]
    .map(str => `<span class="${str.includes('-') ? 'loss' : ''}">${str}</span>`)
    .join('')}</div>`
}

function inventory() {
  const items = gear
    .map((item, id) => ({ item, id }))
    .filter(
      ({ item }) =>
        item[0] === slot &&
        (!filterOnly || item[1] === worn()[1]) &&
        (item[2] + item[3]).toLowerCase().includes(query.trim().toLowerCase())
    )
  return (
    items
      .map(({ item, id }) =>
        btn(
          'preview:' + id,
          `<span class="mini">${glyph(item)}</span><span class="flexible">${itemName(item)}<small>${item[5] ? (slot < 2 ? 'ATK ' : 'DEF ') + item[5] : ''}</small></span>` +
            (worn() === item
              ? '<span class="positive">' + icon('check', 16) + '裝備中</span>'
              : icon('chevron-right', 18)),
          'entry ' + (worn() === item ? 'worn' : '')
        )
      )
      .join('') || `<p>找不到符合的裝備。</p>${btn('reset-search', '清除搜尋與篩選', 'outline')}`
  )
}

function equipmentCard(item, equipped, label = '候選裝備') {
  const title = slot < 2 ? 'ATK' : 'DEF'
  return `<section class="item paper">
    <div class="item-head">
      <div class="seal"><i class="spark"></i>${glyph(item)}<i class="spark"></i></div>
      <div class="flexible">
        <div class="kicker">${equipped ? icon('circle-check', 16) + '裝備中' : label}</div>
        <h1>${itemName(item)}</h1>
        ${item[5] ? `<div class="power">${title} <em>${item[5]}</em>${item[6] ? ' <span></span>穩定度 <em>' + item[6] + '%</em>' : ''}</div>` : ''}
      </div>
      ${equipped ? actionIcon('edit', 'pencil', '編輯裝備') : ''}
    </div>
    ${props(item)}
    ${item[8].length ? `<div class="stones">${item[8].map(name => '<span><img src="../src/assets/images/crystals/enhance.png" alt="">' + name + '</span>').join('')}</div>` : ''}
    ${item === gear[0] ? '<div class="trait">' + icon('sparkle', 15) + '特性　暴擊傷害　Lv. 5</div>' : ''}
  </section>`
}

function equipment() {
  const visible = [0, 1, 2, 3, 4, Math.max(5, slot)]
  return `<div class="slots">${visible.map((id, index) => btn('slot:' + id, glyph(worn(id)) + '<span>' + (index === 5 ? '時裝' : slots[index]) + '</span>', id === slot ? 'active' : '')).join('')}</div>
  ${slot >= 5 ? tabBar(slots.slice(5), slot - 5, 'avatar') : ''}
  <div class="spread">
    ${equipmentCard(worn(), true)}
    <section class="shelf">
      ${heading('裝備庫', btn('add', icon('plus', 17) + '新增', 'light'))}
      <div class="search"><label>${icon('search', 19)}<input type="search" placeholder="搜尋${slots[slot]}裝備" maxlength="40"></label>
        ${btn('filter', icon('sliders-horizontal', 18) + (filterOnly ? '同類' : '篩選'), 'outline ' + (filterOnly ? 'active' : ''))}</div>
      <div id="items" class="paper list">${inventory()}</div>
    </section>
  </div>`
}

function preview(index) {
  comparisonItem = gear[index]
  return `<div class="preview-grid">
      <div>${equipmentCard(comparisonItem, false)}<p>目前裝備　${itemName(worn())}</p><small>面板數值為範例，未套用遊戲公式。</small></div>
      <section class="compare">${heading('面板能力比較')}${statBrowser(true)}</section>
    </div>
    <div class="actions sticky-actions">
      ${btn('close', '取消', 'outline')}
      ${btn('equip:' + index, '更換' + slots[slot], 'primary')}
    </div>`
}

function counter(cmd, amount) {
  const value = cmd.startsWith('attr:')
    ? `<input inputmode="numeric" maxlength="4" data-index="${cmd.split(':')[1]}" value="${amount}">`
    : `<span>${amount}</span>`
  return `<div class="counter">${btn(cmd + ':-1', icon('minus', 17), '', '減少')}${value}${btn(cmd + ':1', icon('plus', 17), '', '增加')}</div>`
}

function basic() {
  return (
    heading(
      '角色設定',
      btn('players', icon('user-round', 18) + player.name + icon('chevron-down', 16), 'light')
    ) +
    '<section class="paper rows">' +
    ['角色等級', 'STR', 'DEX', 'INT', 'AGI', 'VIT']
      .map(
        (name, index) =>
          `<div class="row"><span class="flexible">${name}</span>${counter('attr:' + index, player.values[index])}</div>`
      )
      .join('') +
    '</section>' +
    heading('角色個人能力') +
    tabBar(
      ['無', 'TEC', 'MEN', 'LUK', 'CRT'],
      ['無', 'TEC', 'MEN', 'LUK', 'CRT'].indexOf(player.personal),
      'personal'
    ) +
    (player.personal === '無'
      ? ''
      : `<div class="row">${player.personal}${counter('attr:6', player.values[6])}</div>`) +
    '<p>技能、料理、雷吉斯托環與消耗品會跟著角色切換。</p>'
  )
}

function dashboard() {
  const other = players.find(person => person !== player)
  return (
    heading('角色總覽', btn('page:basic', '角色設定' + icon('chevron-right', 16), 'light')) +
    `<section class="paper rows">
    <h3>${player.name}　Lv. ${player.values[0]}</h3>
    <div class="summary">${['DEX', 'STR', 'ATK'].map((label, index) => '<div>' + label + '<em>' + number([player.values[2], player.values[1], atk()][index]) + '</em></div>').join('')}</div>
  </section>` +
    heading('角色配置') +
    '<div class="paper list">' +
    ['equipment', ...Object.keys(buildNames)]
      .map(key => {
        const config = player.builds[key]
        return btn(
          'page:' + key,
          icon(pages[key][1]) +
            pages[key][0] +
            '<span class="trailing">' +
            (config ? buildNames[key][config.applied] : worn(0)[2]) +
            '</span>' +
            icon('chevron-right', 16),
          'entry'
        )
      })
      .join('') +
    `</div>
    <details class="paper"><summary>傷害計算圖表</summary>
      <p>傷害期望值 · 範例</p>
      ${[
        ['低防禦', 92],
        ['中防禦', 71],
        ['高防禦', 47],
      ]
        .map(
          ([title, amount]) =>
            `<div class="benchmark">${title}<span><i style="width:${amount}%"></i></span>${amount} 萬</div>`
        )
        .join('')}
    </details>
    <details class="paper"><summary>角色對照</summary>
    <div class="comparison"><span>物理輸出</span><span>${player.name}</span><span>${other.name}</span>
    <span>ATK</span><span>${number(atk())}</span><span>${number(gear[other.equipped[0]][9])}</span>
    <span>DEX</span><span>${player.values[2]}</span><span>${other.values[2]}</span></div></details>`
  )
}

function buildBar() {
  const { selected, applied } = book()
  const same = selected === applied
  return (
    (page === 'skill'
      ? ''
      : heading(
          pages[page][0],
          btn(
            'enable',
            `<i class="toggle ${build().enabled ? 'on' : ''}"></i>` +
              (build().enabled ? '啟用' : '停用'),
            'light'
          )
        )) +
    `<div class="bar paper">${btn('builds', icon('book-open', 18) + buildNames[page][selected] + icon('chevron-down', 16))}
    ${same ? '<span class="positive">' + icon('circle-check', 16) + '使用中</span>' : btn('apply', '套用配置', 'primary')}</div>` +
    (same
      ? ''
      : `<p class="notice">預覽中，${player.name} 仍在使用「${buildNames[page][applied]}」。</p>`)
  )
}

// Shooting skill IDs and grid positions follow the existing /character/skill-info diagram.
// Each tuple has the display name, column, half-row and prerequisite ID.
const shootingTree = [
  ['威力射擊', 0, 3, -1],
  ['渦輪射擊', 1, 3, 0],
  ['弱點狙擊', 3, 1, 1],
  ['箭雨', 2, 3, 1],
  ['交叉火線', 4, 3, 3],
  ['黏液射擊', 1, 5, 0],
  ['麻痺射擊', 2, 5, 5],
  ['煙霧彈', 3, 5, 6],
  ['斷腕擊', 4, 5, 7],
  ['射擊要領', 0, 7, -1],
  ['匿蹤', 1, 9, 9],
  ['遠程狙擊', 2, 7, 9],
  ['回氣', 3, 7, 11],
  ['分身射手', 4, 7, 12],
  ['破滅射擊', 3, 10, -1],
  ['征服者', 6, 1, 2],
  ['雙暴風', 5, 2, 4],
  ['退身擊', 5, 4, 4],
  ['曲線砲', 6, 5, 8],
  ['武士弓術', 5, 8, 9],
  ['快速裝載', 6, 3, 4],
  ['元素所及', 6, 7, 13],
  ['貫穿箭', 5, 0, 2],
  ['廣域散射', 5, 6, 8],
  ['狩獵汪', 4, 9, 10],
]

const passiveIds = new Set([9, 11, 12, 19, 21])

function ancestors(id) {
  const result = []
  let parent = shootingTree[id][3]
  while (parent !== -1) {
    result.push(parent)
    parent = shootingTree[parent][3]
  }
  return result
}

function updateNode(id) {
  selectedNode = id
  const state = build()
  const levels = starGem ? state.gems : state.skills
  const before = levels[id] ?? 0
  const next = adjust(before, sign * step)
  if (before === next) {
    notify(next ? '已達 10 級上限' : '已是 0 級')
    return
  }

  const changes = [[id, next]]
  if (!starGem) {
    if (next > 0) {
      ancestors(id)
        .filter(parent => !levels[parent] || levels[parent] < 5)
        .forEach(parent => changes.push([parent, 5]))
    }
    if (next < 5) {
      shootingTree.forEach((_node, child) => {
        if (levels[child] && ancestors(child).includes(id)) {
          changes.push([child, 0])
        }
      })
    }
  }

  if (changes.length > 1) {
    pendingLevels = changes
    const rows = changes
      .map(
        ([skillId, to]) =>
          `<div class="row">${skillIcon(skillId)}${shootingTree[skillId][0]}<em>${levels[skillId] ?? 0} → ${to}</em></div>`
      )
      .join('')
    sheet(
      '確認連動技能',
      rows +
        `<div class="actions">${btn('close', '取消', 'outline')}${btn('levels', '套用變更', 'primary')}</div>`
    )
  } else {
    levels[id] = next
  }
}

function diagram() {
  const { skills, gems } = build()
  const path = [selectedNode, ...ancestors(selectedNode)]
  const center = ([, col, row]) => [42 + 84 * col, 31 + 40 * row]
  const lines = shootingTree
    .map((node, id) => {
      const parent = node[3]
      if (parent < 0) {
        return ''
      }
      const [fromX, fromY] = center(shootingTree[parent])
      const [toX, toY] = center(node)
      const turn = id === 22 || id === 19 ? fromX : fromX + 42
      return `<path d="M${fromX} ${fromY} H${turn} V${toY} H${toX}" class="${path.includes(id) ? 'highlight' : ''}"/>`
    })
    .join('')
  const nodes = shootingTree
    .map((node, id) => {
      const [left, top] = center(node)
      const level = skills[id] || 0,
        gem = gems[id] || 0
      const value = starGem ? gem : level
      const title = node[0] + ' · Lv. ' + level + ' · 星石 ' + gem
      return `<button type="button" data-act="skill:${id}" title="${title}" style="left:${(left / 588) * 100}%;top:${(top / 480) * 100}%" class="node ${value ? 'learned' : ''} ${path.includes(id) ? 'path' : ''} ${id === selectedNode ? 'selected' : ''}">
      ${skillIcon(id)}<span class="badge">${value}</span><span class="node-name">${node[0]}</span>
    </button>`
    })
    .join('')
  return `<div class="diagram paper ${fitTree ? 'fit' : ''} ${starGem ? 'gems' : ''}">
    <div class="branches">
      <svg viewBox="0 0 588 480" preserveAspectRatio="none">${lines}</svg>
      <small>${starGem ? '星石' : '等級'}　${sign > 0 ? '＋' : '−'}${step}<span class="pan-hint">左右滑動</span></small>
      ${nodes}
    </div>
  </div>
  <div class="selection">${icon('sparkle', 16)}${shootingTree[selectedNode][0]}<span>Lv. ${skills[selectedNode] || 0}</span><span>星石 ${gems[selectedNode] || 0}</span></div>`
}

function skill() {
  const { selected, applied } = book()
  const state = build()
  const list = () =>
    shootingTree
      .map(([name], id) => {
        if ((skillTab === 1 && passiveIds.has(id)) || (skillTab === 2 && !passiveIds.has(id))) {
          return ''
        }
        const enabled = state.effects.has(id)
        const caption = skillTab
          ? btn('effect:' + id, check(enabled) + (enabled ? '啟用' : '停用'), 'light')
          : btn('skill:' + id, (sign > 0 ? '+' : '−') + step, 'outline')
        return `<div class="row">${skillIcon(id)}<span class="flexible">${name}
      <small>Lv. ${state.skills[id] || 0}　星石 ${state.gems[id] || 0}</small></span>${caption}</div>`
      })
      .join('')
  const count = state.skills.reduce((sum, level) => sum + level, 0)
  const tools = skillTab
    ? ''
    : (treeView ? btn('fit-tree', fitTree ? '放大' : '全圖', 'light fit-tool') : '') +
      btn('tree-view', treeView ? '清單' : '技能樹圖', 'light')
  const toolbar = skillTab
    ? ''
    : `<div class="adjust paper">${tabBar(['等級', '星石'], +starGem, 'type')}${tabBar(['＋', '−'], sign === 1 ? 0 : 1, 'sign')}${tabBar(['1', '5', '10'], [1, 5, 10].indexOf(step), 'step')}</div>`
  return (
    '<div class="skill-build">' +
    buildBar() +
    (selected === applied
      ? tabBar(['技能一覽', '主動技能', '被動技能'], skillTab, 'skill-tab')
      : '') +
    '</div>' +
    heading('射擊技能', `<small>${count} 點</small>` + tools) +
    toolbar +
    (treeView && !skillTab ? diagram() : '<div class="paper rows">' + list() + '</div>') +
    (skillTab
      ? ''
      : `<p>${treeView ? '點選節點調整數值，連線標示前置技能。' : '點選右側按鈕調整數值。'}多項連動時會先顯示變更。</p>`)
  )
}

function food() {
  const { foods, chosen, enabled } = build()
  return (
    buildBar() +
    heading('料理清單', `<small>已選 ${chosen.length} / 5</small>`) +
    `<fieldset class="paper rows" ${enabled ? '' : 'disabled'}>${foodNames
      .map(
        (name, index) => `
    <div class="row">${btn('food:' + index, check(chosen.includes(index)) + name, 'flexible')}${counter('level:' + index, foods[index])}</div>`
      )
      .join('')}</fieldset>
    <p>右側為料理等級。從 0 級提升時會自動選取，最多同時選 5 道料理。</p>`
  )
}

function support() {
  const state = build()
  const list = supports[page]
    .map(([name, caption], index) => {
      const selected = state.added.includes(index)
      if (!library && !selected) {
        return ''
      }
      return `<div class="row wrap">
      ${btn((library ? 'include:' : 'active:') + index, check(library ? selected : state.active.includes(index)) + name, 'flexible')}
      ${library ? (selected ? '已加入' : '加入') : actionIcon('include:' + index, 'trash', '從配置移除')}
      ${!library && page === 'registlet' && state.active.includes(index) ? counter('level:' + index, state.levels[index]) : ''}
      <small class="description">${caption}</small></div>`
    })
    .join('')
  return (
    buildBar() +
    tabBar(['配置設定', '新增項目'], +library, 'library') +
    `<fieldset class="paper rows" ${state.enabled || library ? '' : 'disabled'}>${list || '<p>尚未加入任何項目。</p>' + btn('library:1', '新增項目', 'outline')}</fieldset>
     <p>取消勾選會停用效果，仍保留在配置中。數值與效果僅供示意。</p>`
  )
}

function save() {
  return (
    heading('存檔') +
    `<p class="notice">這是互動範本，所有資料僅供預覽。重新整理會重設範例。</p>
    ${heading('備份與分享')}<div class="paper list">
    ${btn('export', icon('folder-output') + '匯出角色模擬器資料' + icon('chevron-right', 16), 'entry')}
    ${btn('import', icon('folder-input') + '匯入資料' + icon('chevron-right', 16), 'entry')}</div>
    ${heading('手動操作')}<div class="actions">${btn('simulate', icon('save') + '手動存檔', 'outline')}${btn('simulate', icon('archive') + '手動讀取', 'outline')}</div>
    <details class="paper danger"><summary>刪除角色模擬器資料</summary>
    <p>正式版須先將計數器調至 10。範本不提供刪除操作。</p></details>`
  )
}

// Static snapshots for layout comparison. The simulator's calculation engine stays separate.
const exampleProfiles = [
  // 武器攻擊力、物理貫穿、穩定率、暴擊率、暴擊傷害、命中、迴避、攻速、DEF、MDEF、遠距
  [2065, 45, 100, 145, 317, 734, 284, 3820, 480, 367, 20],
  [1103, 40, 100, 146, 306, 744, 290, 3670, 565, 411, 22],
  [1224, 40, 96, 147, 305, 718, 298, 3670, 642, 411, 20],
  [2445, 40, 93, 145, 307, 718, 298, 3670, 642, 411, 20],
  [1087, 40, 95, 125, 286, 732, 298, 3670, 642, 411, 20],
  [2674, 40, 88, 125, 286, 718, 298, 3670, 642, 411, 20],
]

function panelGroups(primary = worn(0), secondary = worn(1)) {
  const [attack, pierce, stable, critical, criticalDamage, hit, dodge, speed, def, mdef, far] =
    exampleProfiles[gear.indexOf(primary)]
  const arrow = secondary === gear[7]
  return {
    '物理攻擊': {
      ATK: primary[9],
      武器攻擊力: attack,
      主手武器基礎攻擊力: primary[5],
      副手武器攻擊力: secondary[5],
      物理貫穿: pierce + '%',
      穩定率: stable + '%',
      暴擊率: critical,
      暴擊傷害: criticalDamage + '%',
    },
    '能力點數': {
      STR: player.values[1],
      DEX: player.values[2],
      INT: player.values[3],
      AGI: player.values[4],
      VIT: player.values[5],
    },
    'HP、MP': {
      'HP上限': 15679,
      'MP上限': 1874,
      'HP自然回復': 637,
      'MP自然回復': 28,
      '攻擊MP回復': 91,
      '等效HP(物理)': 18332,
      '等效HP(魔法)': 19319,
    },
    '魔法攻擊': {
      MATK: 910,
      魔法貫穿: '-5%',
      魔法穩定率: '100%',
      魔穩浮動下限: '90%',
      魔穩浮動上限: '100%',
      魔法暴擊率: 30,
      無屬性魔法暴擊率: 30,
      魔法暴擊傷害: '175%',
    },
    '防禦': {
      DEF: def,
      MDEF: mdef,
      物理抗性: '15%',
      魔法抗性: '20%',
      受到物理傷害: '85%',
      受到魔法傷害: '80%',
      受到百分比傷害: '100%',
      阻擋性能: '10%',
      阻擋回復: '20%',
      閃躲次數: 4,
      閃躲回復: '15%',
      異常抗性: '5%',
    },
    '命中、迴避、速度': {
      命中: hit,
      迴避: dodge,
      絕對命中: '10%',
      絕對迴避: '5%',
      攻擊速度: speed,
      詠唱速度: 1078,
      動作時間: '88%',
      詠唱時間: '48%',
    },
    '傷害修正項目': {
      拔刀攻擊倍率: '100%',
      拔刀攻擊常數: 0,
      近距離威力: '12%',
      遠距離威力: far + '%',
      傷害倍率: '110%',
    },
    '特殊加成': {
      仇恨值: '-30%',
      看穿: '5%',
      破防: '15%',
      物理追擊: '10%',
      魔法追擊: '0%',
      物理屏障: 300,
      魔法屏障: 300,
      百分比屏障: '5%',
      反彈傷害: '0%',
      反作用傷害: '0%',
    },
    '屬性增傷': {
      對無屬性傷害: '0%',
      對火屬性傷害: '5%',
      對水屬性傷害: '0%',
      對風屬性傷害: '5%',
      對地屬性傷害: arrow ? '25%' : '0%',
      對光屬性傷害: '0%',
      對暗屬性傷害: '10%',
    },
  }
}

function panelRows(compare) {
  const original = panelGroups()
  const target = compare
    ? panelGroups(slot === 0 ? comparisonItem : worn(0), slot === 1 ? comparisonItem : worn(1))
    : original
  return Object.entries(original).flatMap(([group, stats]) =>
    Object.entries(stats).map(([label, amount]) => {
      const percent = String(amount).endsWith('%')
      const delta = parseFloat(target[group][label]) - parseFloat(amount)
      return {
        group,
        label,
        original: percent ? amount : number(amount),
        delta,
        unit: percent ? '%' : '',
      }
    })
  )
}

function statList(rows, compare) {
  const sources = {
    ATK: '主手　' + worn(0)[2],
    武器攻擊力: '包含武器 ATK 與精鍊加成',
    物理貫穿: '裝備、技能與消耗品',
    穩定率: '武器與角色能力',
    暴擊率: '裝備、料理與技能',
    暴擊傷害: '角色能力與裝備特性',
  }
  const groups = Object.groupBy(rows, row => row.group)
  return (
    Object.entries(groups)
      .map(
        ([group, values]) =>
          `<section>${heading(group)}${values
            .map(({ label, original, delta, unit }) => {
              if (!compare && sources[label]) {
                return `<details><summary>${label}<em>${original}</em></summary><p>${sources[label]}</p></details>`
              }
              if (!compare) {
                return `<div class="stat"><span>${label}</span><em>${original}</em></div>`
              }
              return `<div class="diff"><span>${label}</span><span>${original}</span><span class="${delta < 0 ? 'loss' : delta > 0 ? 'positive' : ''}">${delta ? signed(delta) + unit : '—'}</span></div>`
            })
            .join('')}</section>`
      )
      .join('') || '<p>沒有符合條件的能力。</p>'
  )
}

function statBrowser(compare) {
  const rows = panelRows(compare)
  const changed = rows.filter(row => row.delta)
  return `<div class="stat-browser" data-changed="${compare && changed.length ? 1 : 0}">
    <div class="stat-filters">
      ${compare ? tabBar(['全部 ' + rows.length, '變動 ' + changed.length], changed.length ? 1 : 0, 'filter-stats') : ''}
      <div class="search"><label>${icon('search', 17)}<input class="stat-search" type="search" placeholder="${compare ? '搜尋' : '搜尋 ' + rows.length + ' 項能力'}"></label></div>
      ${compare ? '<div class="diff columns"><span>面板能力</span><span>原數值</span><span>差值</span></div>' : ''}
    </div>
    <div class="stat-list">${statList(compare && changed.length ? changed : rows, compare)}</div>
  </div>`
}

function refreshStats(browser) {
  const compare = !!browser.closest('.compare')
  const words = browser.querySelector('input').value.trim().toLowerCase()
  const rows = panelRows(compare).filter(
    row =>
      (browser.dataset.changed === '0' || row.delta) &&
      (row.group + row.label).toLowerCase().includes(words)
  )
  browser.querySelector('.stat-list').innerHTML = statList(rows, compare)
  browser.querySelector('.stat-list').scrollTop = 0
}

function readout() {
  return heading('角色能力') + statBrowser(false)
}

const damageExamples = [
  {
    id: 4,
    caption: '交叉火線',
    charge: '蓄力 5 層',
    parts: [
      { name: '交叉火線・主攻擊', amount: 1245680, count: 1 },
      { name: '交叉火線・蓄力後追加攻擊', amount: 186400, count: 4 },
      { name: '分身射手・追加攻擊', amount: 95000, count: 1 },
    ],
  },
  {
    id: 2,
    caption: '弱點狙擊',
    charge: '',
    parts: [{ name: '弱點狙擊', amount: 920000, count: 1 }],
  },
  {
    id: 3,
    caption: '箭雨',
    charge: '',
    parts: [{ name: '箭雨・範圍攻擊', amount: 72000, count: 8 }],
  },
]

function damage() {
  const skills = damageExamples
    .map(
      ({ id, caption, charge, parts }, index) => `
    <details class="damage-skill paper" ${index === 0 ? 'open' : ''}>
      <summary>${skillIcon(id)}<span class="flexible">${caption}${charge ? '<small>' + charge + '</small>' : ''}</span><em class="total">${number(parts.reduce((sum, part) => sum + part.amount * part.count, 0))}</em></summary>
      ${parts
        .map(
          ({ name, amount, count }, partIndex) => `
        <div class="part">
          <label>
            <input type="checkbox" checked data-amount="${amount * count}">
            <span>${name}</span><em>${number(amount)}${count > 1 ? ' × ' + count : ''}</em>
          </label>
          <details class="buffs" ${index === 0 && partIndex === 0 ? 'open' : ''}>
            <summary>${icon('sliders-horizontal', 16)} 加成與 BUFF</summary>
            <div class="buff-options">
              <span>可選加成</span>
              <label><input type="checkbox" checked>遠距離威力</label>
              <label><input type="checkbox">近距離威力</label>
              <span>其他增益</span>
              <label><input type="checkbox">必定暴擊</label>
              <label><input type="checkbox">消耗 MP 減半</label>
            </div>
          </details>
        </div>`
        )
        .join('')}
    </details>`
    )
    .join('')
  const fields = [
    ['慣性 (%)', 250],
    ['連擊倍率 (%)', 100],
    ['目標等級', 300],
    ['目標防禦', 500],
    ['物理抗性 (%)', 10],
    ['魔法抗性 (%)', 10],
  ]
  return `<div class="damage-switch">${tabBar(['技能傷害', '基本與目標設定'], 0, 'damage-tab')}</div>
  <small class="sample-note">示例僅加總已勾選的分段，未套用 BUFF 與目標設定。</small>
  <div class="damage-grid">
    <section>
      ${heading('射擊技能', '<small>勾選項目的期望值</small>')}
      ${skills}
    </section>
    <section>
      ${heading('基本與目標設定')}
      <div class="paper parameters">
        ${fields.map(([label, amount]) => `<label>${label}<input type="number" inputmode="numeric" value="${amount}"></label>`).join('')}
        <label>距離<select><option>遠距離</option><option>近距離</option></select></label>
        <label>屬性<select>${['無', '火', '水', '風', '地', '光', '暗'].map(value => '<option>' + value + '屬性</option>').join('')}</select></label>
        <div class="buff-options"><span>目標異常狀態</span>
          <label><input type="checkbox">衰弱</label><label><input type="checkbox">降防</label>
        </div>
      </div>
    </section>
  </div>`
}

dialog.addEventListener('change', event => {
  if (!event.target.matches('[data-amount]')) {
    return
  }
  const group = event.target.closest('.damage-skill')
  const selected = [...group.querySelectorAll('[data-amount]:checked')]
  group.querySelector('.total').textContent = number(
    selected.reduce((sum, input) => sum + Number(input.dataset.amount), 0)
  )
})

function render() {
  const scrollLeft = main.querySelector('.diagram')?.scrollLeft ?? 0
  const aside = document.querySelector('aside')
  const keyword = aside.querySelector('.stat-search')?.value
  const scrollTop = aside.scrollTop
  navigation()
  main.innerHTML = {
    equipment,
    basic,
    dashboard,
    skill,
    food,
    registlet: support,
    consumables: support,
    save,
  }[page]()
  main.className = page
  if (page === 'equipment') {
    main.querySelector('input').value = query
  }
  const tree = main.querySelector('.diagram')
  if (tree) {
    tree.scrollLeft = scrollLeft
  }
  aside.innerHTML = readout()
  if (keyword) {
    aside.querySelector('input').value = keyword
    refreshStats(aside.querySelector('.stat-browser'))
  }
  aside.scrollTop = scrollTop
}

function sheet(title, content, mode = '') {
  dialog.className = mode
  dialog.innerHTML =
    `<div class="sheet-title">${heading(title, actionIcon('close', 'x', '關閉'))}</div>` + content
  if (!dialog.open) {
    dialog.showModal()
    dialog.focus({ preventScroll: true })
  }
  dialog.scrollTop = 0
}

function notify(message, reverse = null) {
  clearTimeout(timer)
  undo = reverse
  toast.innerHTML = message + (undo ? btn('undo', icon('rotate-ccw', 16) + '復原') : '')
  toast.hidden = false
  timer = setTimeout(() => (toast.hidden = true), undo ? 5500 : 2600)
}

function resetSearch() {
  query = ''
  filterOnly = false
}

function changePage() {
  const hash = location.hash.slice(1)
  page = Object.hasOwn(pages, hash) ? hash : 'equipment'
  dialog.close()
  toast.hidden = true
  skillTab = 0
  library = false
  render()
  window.scrollTo(0, 0)
}

function toggle(list, index) {
  if (list.includes(index)) {
    list.splice(list.indexOf(index), 1)
  } else {
    list.push(index)
  }
}

function adjust(amount, change, max = 10) {
  return Math.max(0, Math.min(max, amount + change))
}

function chooseFood(index) {
  const { chosen } = build()
  if (!chosen.includes(index) && chosen.length === 5) {
    notify('已選滿 5 道料理，請先取消一道。')
    return false
  }
  toggle(chosen, index)
  return true
}

document.addEventListener('click', event => {
  const control = event.target.closest('[data-act]')
  if (!control) {
    return
  }
  const [cmd, value, change] = control.dataset.act.split(':')
  const index = Number(value)
  switch (cmd) {
    case 'about':
      return sheet(
        '櫻庭手札',
        `<p>角色模擬・互動範本</p><p>試著從裝備庫挑選另一把弓，查看差值並更換。也可以到技能頁試調等級，或在料理頁切換配置。</p><p>此處的裝備、數值與技能僅供試排，不會讀寫遊戲資料或網站存檔。重新整理即可重設。</p>`
      )
    case 'page':
      dialog.close()
      location.hash = value
      return
    case 'close':
      return dialog.close()
    case 'more':
      return sheet(
        '更多功能',
        Object.entries(pages)
          .slice(4)
          .map(([key, [label, name]]) =>
            btn(
              'page:' + key,
              icon(name) + label + icon('chevron-right', 18),
              'entry ' + (page === key ? 'worn' : '')
            )
          )
          .join('') + btn('about', icon('info') + '關於互動範本', 'entry')
      )
    case 'players':
      return sheet(
        '切換角色',
        players
          .map((person, option) =>
            btn(
              'player:' + option,
              person.name +
                '　Lv. ' +
                person.values[0] +
                '<small>' +
                buildNames.skill[person.builds.skill.applied] +
                ' · ' +
                buildNames.food[person.builds.food.applied] +
                '</small>' +
                (player === person ? icon('circle-check') : ''),
              'entry ' + (player === person ? 'worn' : '')
            )
          )
          .join('') + '<p>角色切換時會一併帶入已套用的配置。</p>'
      )
    case 'player':
      player = players[index]
      slot = skillTab = 0
      resetSearch()
      dialog.close()
      toast.hidden = true
      break
    case 'stats':
      return sheet('角色能力', statBrowser(false), 'stats-panel')
    case 'damage':
      return sheet('傷害計算', damage(), 'damage-panel')
    case 'damage-tab':
      dialog.querySelector('.damage-grid').classList.toggle('settings', index === 1)
      dialog
        .querySelectorAll('.damage-switch button')
        .forEach(button => button.classList.toggle('active', button === control))
      dialog.scrollTop = 0
      return
    case 'filter-stats': {
      const browser = control.closest('.stat-browser')
      browser.dataset.changed = value
      browser
        .querySelectorAll('[data-act^="filter-stats:"]')
        .forEach(button => button.classList.toggle('active', button === control))
      refreshStats(browser)
      return
    }

    case 'slot':
    case 'avatar':
      slot = cmd === 'avatar' ? index + 5 : index
      resetSearch()
      break
    case 'filter':
      filterOnly = !filterOnly
      notify(filterOnly ? '僅顯示' + worn()[3] : '顯示此欄位的所有裝備')
      break
    case 'reset-search':
      resetSearch()
      break
    case 'preview':
      if (worn() === gear[index]) {
        return sheet('裝備中', equipmentCard(worn(), false, '目前裝備'))
      }
      return sheet('裝備預覽', preview(index), 'preview')

    case 'equip': {
      const target = player.equipped
      const previous = target[slot]
      const field = slot
      target[field] = index
      dialog.close()
      resetSearch()
      notify('已更換' + slots[field], () => {
        target[field] = previous
        resetSearch()
      })
      window.scrollTo(0, 0)
      break
    }
    case 'undo':
      undo?.()
      notify('已復原')
      break
    case 'edit':
      return sheet(
        '裝備設定',
        `<h3>${glyph(worn())}${itemName(worn())}</h3>
      ${['基礎數值', '能力', '鍛晶', '裝備特性', '標籤']
        .map(
          (name, option) =>
            `<details><summary>${name}</summary>${
              [
                '<p>' + (slot < 2 ? 'ATK ' : 'DEF ') + worn()[5] + '</p>',
                props(worn()),
                '<p>' + (worn()[8].join('、') || '尚未設定') + '</p>',
                '<p>' + (worn() === gear[0] ? '暴擊傷害 Lv. 5' : '尚未設定') + '</p>',
                '<p>尚未設定</p>',
              ][option]
            }</details>`
        )
        .join('')}<p>本範本示範編輯分組，未開放修改裝備資料。</p>`
      )
    case 'add':
      return sheet(
        '新增裝備',
        '<details open><summary>從裝備資料庫新增</summary><p>可按名稱或能力搜尋，再一次加入多件裝備。</p></details><details><summary>自訂裝備</summary><p>先選擇類型，再填寫數值、能力與鍛晶。</p></details><p>範本僅展示入口。試換裝請從裝備庫選擇。</p>'
      )
    case 'attr':
      player.values[index] = Math.max(1, player.values[index] + Number(change))
      break
    case 'personal':
      player.personal = ['無', 'TEC', 'MEN', 'LUK', 'CRT'][index]
      break
    case 'builds':
      return sheet(
        '選擇配置',
        buildNames[page]
          .map((name, option) =>
            btn(
              'build:' + option,
              name + (option === book().applied ? '<span class="positive">使用中</span>' : '預覽'),
              'entry ' + (book().selected === option ? 'worn' : '')
            )
          )
          .join('') + '<p>選擇後可先查看內容，按「套用配置」才會變更角色綁定。</p>'
      )
    case 'build':
      book().selected = index
      skillTab = 0
      dialog.close()
      break
    case 'apply':
      book().applied = book().selected
      notify('已套用至' + player.name)
      break
    case 'enable':
      build().enabled = !build().enabled
      break
    case 'skill-tab':
      skillTab = index
      break
    case 'type':
      starGem = !!index
      break
    case 'sign':
      sign = index ? -1 : 1
      break
    case 'step':
      step = [1, 5, 10][index]
      break
    case 'tree-view':
      treeView = !treeView
      break
    case 'fit-tree':
      fitTree = !fitTree
      break
    case 'skill':
      updateNode(index)
      break
    case 'levels':
      pendingLevels.forEach(([id, level]) => (build().skills[id] = level))
      pendingLevels = null
      dialog.close()
      break
    case 'effect':
      if (build().effects.has(index)) {
        build().effects.delete(index)
      } else {
        build().effects.add(index)
      }
      break

    case 'level': {
      const levels = page === 'food' ? build().foods : build().levels
      const next = adjust(levels[index], Number(change))
      if (
        page === 'food' &&
        !levels[index] &&
        next &&
        !build().chosen.includes(index) &&
        !chooseFood(index)
      ) {
        return
      }
      levels[index] = next
      break
    }
    case 'food':
      chooseFood(index)
      break
    case 'library':
      library = !!index
      break
    case 'include':
      toggle(build().added, index)
      if (!library) {
        notify('已從配置移除')
      }
      break
    case 'active':
      toggle(build().active, index)
      break
    case 'export':
      return sheet(
        '匯出範圍',
        ['角色', '裝備', '技能配置', '料理配置', '角色對照表']
          .map(name => '<label class="row"><input type="checkbox" checked>' + name + '</label>')
          .join('') + '<p>範本不產生實際檔案。</p>'
      )
    case 'import':
      return sheet('匯入資料', '<p>匯入後保留原本的資料。</p><p>範本不會開啟或讀取任何檔案。</p>')
    case 'simulate':
      return notify('預覽模式，不會讀寫存檔。')
  }
  render()
})

document.addEventListener('input', event => {
  if (event.target.matches('.stat-search')) {
    refreshStats(event.target.closest('.stat-browser'))
  }
})

main.addEventListener('input', event => {
  if (event.target.type !== 'search') {
    return
  }
  query = event.target.value
  document.querySelector('#items').innerHTML = inventory()
})

main.addEventListener('focusin', event => {
  if (event.target.matches('[data-index]')) {
    event.target.select()
  }
})

main.addEventListener('change', event => {
  const input = event.target
  if (!input.matches('[data-index]')) {
    return
  }

  const index = Number(input.dataset.index)
  if (/^\d+$/.test(input.value)) {
    player.values[index] = Math.max(1, Number(input.value))
  }
  input.value = player.values[index]
  document.querySelector('.player .level').textContent = 'Lv. ' + player.values[0]
  document.querySelector('aside').innerHTML = readout()
})

dialog.addEventListener('close', () => {
  if (!dialog.open) {
    dialog.replaceChildren()
    pendingLevels = null
    comparisonItem = null
  }
})

dialog.addEventListener('click', event => {
  if (event.target !== dialog) {
    return
  }
  const box = dialog.getBoundingClientRect()
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  ) {
    dialog.close()
  }
})

window.addEventListener('hashchange', changePage)
changePage()

if (firstView === 'damage') {
  document.querySelector('[data-act="damage"]').click()
} else if (firstView === 'compare' && page === 'equipment') {
  document.querySelector('[data-act="preview:1"]').click()
}
