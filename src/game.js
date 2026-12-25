// 游戏规则：发哪张卡、怎么加减、算哪种结局、前几天留下了什么。
// 这里不碰画面，也不碰存档，给什么算什么，所以可以单独拿出来核对。

// 四样东西都从正中间开始，掉到 0 或者涨到 100，这一天就提前结束
const START = 50
const LOWEST = 0
const HIGHEST = 100

// 一天开始时四样东西的数值，比如 { power: 50, parts: 50, fame: 50, talk: 50 }
export function startValues(day) {
  const values = {}
  for (const meter of day.meters) {
    values[meter.key] = START
  }
  return values
}

// 从第 step 格开始，找下一张该发的卡。
// 一格里可以备几张卡，按顺序发第一张合适的：
// 不带 if 的随时能发；带 if 的，要今天做过那件事（flags），或者前几天留下过那件事（world）。
// 整格都不合适就跳到下一格。全部发完了返回 null。
export function findCard(day, step, flags, world) {
  for (let index = step; index < day.cards.length; index++) {
    const card = day.cards[index].find((one) => {
      return !one.if || flags[one.if] || world[one.if]
    })
    if (card) {
      return { card, step: index }
    }
  }
  return null
}

// 选了一边以后，四样东西怎么变。
// 返回新的数值；哪样先见底或者满了，end 就记下是哪样、哪一头，没有就是 null。
export function applyChoice(values, option) {
  const next = { ...values }
  let end = null
  for (const key of Object.keys(option.fx)) {
    next[key] = Math.max(LOWEST, Math.min(HIGHEST, next[key] + option.fx[key]))
    // 一次碰到两样时，只算先碰到的那一样
    if (!end && next[key] === LOWEST) {
      end = { meter: key, side: 'low' }
    }
    if (!end && next[key] === HIGHEST) {
      end = { meter: key, side: 'high' }
    }
  }
  return { values: next, end }
}

// 撑到最后时，结局的那句话看哪样东西最高。一样高就取排在前面的。
export function bestMeter(day, values) {
  let best = day.meters[0]
  for (const meter of day.meters) {
    if (values[meter.key] > values[best.key]) {
      best = meter
    }
  }
  return best.key
}

// 快到头了（太低或太高），指标要晃一下提醒
export function isNearEnd(value) {
  return value <= 18 || value >= 82
}

// 前几天留下的事，后面的身份会碰到。
// 每玩完一天会留下：“身份.done”，“身份.broke”（提前结束）或“身份.fine”（撑到最后），
// 还有那天做过的每件事，比如 “lord.fixed”。
// 只看排在这一天前面的日子：后一天的事影响不到前一天。
export function worldBefore(days, results, dayIndex) {
  const world = {}
  for (const day of days.slice(0, dayIndex)) {
    const result = results[day.id]
    if (!result) {
      continue
    }
    world[day.id + '.done'] = true
    world[day.id + (result.end ? '.broke' : '.fine')] = true
    for (const flag of result.flags) {
      world[day.id + '.' + flag] = true
    }
  }
  return world
}

// 提前结束的那两句话：{ why: '力气见底', end: '你停在四楼半……' }
export function endingText(day, end) {
  const meter = day.meters.find((one) => one.key === end.meter)
  return meter[end.side]
}

// 撑到最后的那句话
export function winText(day, meterKey) {
  const meter = day.meters.find((one) => one.key === meterKey)
  return meter.win
}
