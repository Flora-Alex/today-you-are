// 存档：只管把进度放进 localStorage、再读出来。
// 存的内容长这样：
// {
//   firstDate: '2026-12-25',          第一次打开是哪天，那天算第一天
//   hintSeen: true,                   “卡片能左右滑”的提示看过了
//   results: {                        每天的结局，重玩会盖掉原来的
//     lift: { time: '15:30', end: { meter: 'power', side: 'low' }, flags: ['screw'] },
//     lord: { time: '23:00', end: null, flags: ['window', 'fixed'] },
//   },
// }
//
// 无痕模式、存储满了、被系统禁用时，localStorage 一碰就报错，所以读和写都接住。
// 存不了也不耽误玩：这次打开期间，进度一直在 App.vue 的 save 里，只是关掉页面就没了。

// 正常玩和试玩（网址带 ?all）各存一份，互不相干
const NAMES = {
  normal: 'today-you-are',
  trial: 'today-you-are.all',
}

function emptySave() {
  return { firstDate: '', hintSeen: false, results: {} }
}

// kind 是 'normal' 或 'trial'
export function loadSave(kind) {
  try {
    const text = localStorage.getItem(NAMES[kind])
    if (!text) {
      return emptySave()
    }
    const saved = JSON.parse(text)
    // 存档可能是旧版本留下的，缺什么补什么
    return {
      ...emptySave(),
      ...saved,
      results: { ...saved.results },
    }
  } catch (error) {
    // 读不了，或者存档坏了，都当作第一次打开
    return emptySave()
  }
}

// 存上了返回 true，存不了返回 false
export function storeSave(kind, save) {
  try {
    localStorage.setItem(NAMES[kind], JSON.stringify(save))
    return true
  } catch (error) {
    return false
  }
}
