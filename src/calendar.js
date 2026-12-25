// 日期：今天是哪天、两天之间隔了几天。都按手机本地时间算。
// 日期统一写成 '2026-12-25' 这样的文字，方便存、方便比。

function twoDigits(number) {
  return String(number).padStart(2, '0')
}

// 现在是哪天，比如 '2026-12-25'
export function todayKey() {
  const now = new Date()
  return now.getFullYear() + '-' + twoDigits(now.getMonth() + 1) + '-' + twoDigits(now.getDate())
}

// 把 '2026-12-25' 变回日期。定在中午 12 点：
// 有的地方一年会拨两次钟，定在中午，加减天数时不会被那一个小时带到前一天或后一天。
function noonOf(key) {
  const [year, month, date] = key.split('-').map(Number)
  return new Date(year, month - 1, date, 12)
}

const ONE_DAY = 24 * 60 * 60 * 1000

// 从 from 到 to 过了几个零点。同一天是 0，第二天是 1。
export function daysBetween(from, to) {
  return Math.round((noonOf(to) - noonOf(from)) / ONE_DAY)
}

// 某天再往后数几天，写成 “12 月 26 日”
export function dateText(key, daysLater) {
  const date = noonOf(key)
  date.setDate(date.getDate() + daysLater)
  return date.getMonth() + 1 + ' 月 ' + date.getDate() + ' 日'
}
