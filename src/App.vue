<script setup>
// 总管：现在该显示哪个画面、玩的是哪一天、今天是第几天，进度存在哪。
// 四个画面各自只管显示，要换画面、要改进度时发消息（emit）上来，都在这里办。
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { DAYS } from './days/index.js'
import { loadSave, storeSave } from './save.js'
import { todayKey, daysBetween, dateText } from './calendar.js'
import { worldBefore, endingText } from './game.js'
import Cover from './components/Cover.vue'
import Play from './components/Play.vue'
import Ending from './components/Ending.vue'
import Days from './components/Days.vue'
import BookCover from './components/BookCover.vue'
import BookEnding from './components/BookEnding.vue'
import BookDays from './components/BookDays.vue'

// ———— 进度 ————
// 网址后面带 ?all 是试玩：所有天都开着，另存一份，不碰真正的进度
const isTrial = new URLSearchParams(location.search).has('all')
const saveKind = isTrial ? 'trial' : 'normal'

const save = ref(loadSave(saveKind))
const today = ref(todayKey())

// 第一次打开的这天，就是第一天
if (!save.value.firstDate) {
  save.value.firstDate = today.value
}

// 进度一有变化就存。deep：里面哪一层变了都算；immediate：一打开先存一次，把第一天记下
watch(
  save,
  () => {
    storeSave(saveKind, save.value)
  },
  { deep: true, immediate: true },
)

// ———— 今天是第几天 ————
// 从 0 数起：第一天是 0。手机的日期被往回调了，也当作第一天
const todayIndex = computed(() => {
  return Math.max(0, daysBetween(save.value.firstDate, today.value))
})

// 开了几天。每过一个零点多开一天，开到写好的最后一天为止
const openCount = computed(() => {
  if (isTrial) {
    return DAYS.length
  }
  return Math.min(todayIndex.value + 1, DAYS.length)
})

// 页面可能一直开着，或者切到后台第二天才切回来，所以要时不时看一眼日期。
// 切回来的时候看一次，开着的时候每半分钟看一次。
function checkDate() {
  today.value = todayKey()
}
onMounted(() => {
  document.addEventListener('visibilitychange', checkDate)
  window.addEventListener('pageshow', checkDate)
  setInterval(checkDate, 30 * 1000)
})

// ———— 摆成手机还是摆成书 ————
// 窗口够宽也够高，就摆成一本摊开的书；不然还是手机屏。
// 800×480 是书上最小的字还看得清的大小。手机横过来不到 480 高，所以手机上永远不会变成书
const roomy = window.matchMedia ? window.matchMedia('(min-width: 800px) and (min-height: 480px)') : null
const isBook = ref(Boolean(roomy && roomy.matches))
if (roomy) {
  roomy.addEventListener('change', () => {
    isBook.value = roomy.matches
  })
}

// ———— 现在是哪个画面 ————
const screen = ref('cover') // 'cover' 封面、'play' 玩、'ending' 结局、'days' 这几天
const dayIndex = ref(0) // 封面、玩、结局说的是第几天
const lastResult = ref(null) // 刚玩完的结果，给结局画面用
const playCount = ref(0) // 玩了第几次。每次加一，Vue 才会换一个全新的“玩”上来
const DAWN = ['#f6c9a8', '#8fb3d9'] // 清晨的天色
const sky = ref(DAWN) // 天空的颜色：[下面的, 上面的]

const day = computed(() => DAYS[dayIndex.value])

// 一天的日期：第一天的日期往后数
function dateOf(index) {
  return dateText(save.value.firstDate, index)
}

// 一天的第一张卡。封面的天色跟着它走：大多数身份是清晨，鬼是半夜上班的，封面就是黑的
function firstCard(index) {
  const firstCards = DAYS[index].cards[0]
  return firstCards[firstCards.length - 1]
}

function showCover(index) {
  dayIndex.value = index
  sky.value = firstCard(index).sky
  screen.value = 'cover'
}

// “这几天”不属于哪一天，固定用清晨的天色，字才一直看得清
function showDays() {
  sky.value = DAWN
  screen.value = 'days'
}

function startPlay() {
  playCount.value++
  screen.value = 'play'
}

// 从“这几天”返回：回今天的封面。写好的日子都过完了，就回最后一天的
function backFromDays() {
  showCover(Math.min(todayIndex.value, DAYS.length - 1))
}

// 一天玩完：记下结局（重玩会盖掉原来的），再去结局画面
function onDone(result) {
  save.value.results[day.value.id] = {
    time: result.time,
    end: result.end,
    flags: result.flags,
  }
  lastResult.value = result
  screen.value = 'ending'
}

// 一打开：今天有内容就上今天的封面；写好的日子都过完了，直接看这几天
if (todayIndex.value < DAYS.length) {
  showCover(todayIndex.value)
} else {
  showDays()
}

// 停在今天的封面上过了零点：换成新一天的封面。
// 正在玩或者在看结局就不打断，结局画面上的按钮会自己变。
watch(todayIndex, (now, before) => {
  if (screen.value === 'cover' && dayIndex.value === before && now < DAYS.length) {
    showCover(now)
  }
})

// ———— 键盘 ————
// 封面和结局上，空格或回车就是按那个最显眼的按钮。玩的时候怎么按，在 Play.vue 里
let shownAt = 0 // 这个画面是什么时候出来的
watch(screen, () => {
  shownAt = performance.now()
})

function onKey(event) {
  if (event.key !== ' ' && event.key !== 'Enter') {
    return
  }
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
    return
  }
  // 用 Tab 键走到某个按钮上了，就让那个按钮自己响应
  if (event.target instanceof Element && event.target.closest('button')) {
    return
  }
  // 画面刚换上来的一小会儿不算，免得连按两下，结局还没看见就过去了
  if (performance.now() - shownAt < 500) {
    return
  }
  if (screen.value === 'cover') {
    startPlay()
  } else if (screen.value === 'ending') {
    if (waiting.value) {
      showCover(waiting.value.index)
    } else {
      showDays()
    }
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))

// ———— 给各个画面准备的东西 ————
// 前几天留下的事，玩的时候要用
const world = computed(() => {
  return worldBefore(DAYS, save.value.results, dayIndex.value)
})

// 明天是谁。试玩时所有天都开着，没有“明天”
const tomorrow = computed(() => {
  if (isTrial) {
    return null
  }
  return DAYS[todayIndex.value + 1] || null
})

// 已经开了、还没玩的第一天
const waiting = computed(() => {
  for (let index = 0; index < openCount.value; index++) {
    if (!save.value.results[DAYS[index].id]) {
      return { index: index, date: dateOf(index) }
    }
  }
  return null
})

// “这几天”里的每一格
const cells = computed(() => {
  return DAYS.map((one, index) => {
    const result = save.value.results[one.id]
    const cell = {
      day: one,
      date: dateOf(index),
      isToday: index === todayIndex.value,
      state: 'locked',
      time: '',
      why: '',
    }
    if (index >= openCount.value) {
      cell.state = 'locked'
    } else if (result && result.end) {
      cell.state = 'lost'
      cell.time = result.time
      cell.why = endingText(one, result.end).why
    } else if (result) {
      cell.state = 'won'
    } else if (index === todayIndex.value) {
      cell.state = 'today'
    } else if (index < todayIndex.value) {
      cell.state = 'missed'
    } else {
      cell.state = 'trial'
    }
    return cell
  })
})
</script>

<template>
  <div :class="isBook ? 'desk' : 'phone'" :style="{ '--sky-low': sky[0], '--sky-high': sky[1] }">
    <component
      :is="isBook ? BookCover : Cover"
      v-if="screen === 'cover'"
      :day="day"
      :date="dateOf(dayIndex)"
      :is-today="dayIndex === todayIndex"
      :played="Boolean(save.results[day.id])"
      :night="Boolean(firstCard(dayIndex).night)"
      @start="startPlay"
      @days="showDays"
    />

    <!-- key 一变，Vue 会扔掉旧的、换一个全新的上来，“再来一次”就靠它从头开始 -->
    <Play
      v-else-if="screen === 'play'"
      :key="playCount"
      :day="day"
      :world="world"
      :show-hint="!save.hintSeen"
      :book="isBook"
      @sky="sky = $event.sky"
      @hint-seen="save.hintSeen = true"
      @done="onDone"
    />

    <component
      :is="isBook ? BookEnding : Ending"
      v-else-if="screen === 'ending'"
      :day="day"
      :result="lastResult"
      :is-today="dayIndex === todayIndex"
      :tomorrow="tomorrow"
      :waiting="waiting"
      @again="startPlay"
      @days="showDays"
      @play="showCover"
    />

    <component
      :is="isBook ? BookDays : Days"
      v-else
      :cells="cells"
      :trial="isTrial"
      :no-more="openCount === DAYS.length"
      @pick="showCover"
      @back="backFromDays"
    />
  </div>
</template>

<style scoped>
/* 手机屏。所有画面都叠在这一块里 */
.phone {
  /* 屏幕的宽和高。100dvh 是“现在真正看得见的高度”，浏览器的地址栏收起、弹出时会跟着变 */
  --w: 100vw;
  --h: 100vh;
  /* 让开刘海和底部横条。没有刘海的手机，上面也留一点 */
  --top: max(env(safe-area-inset-top, 0px), 12px);
  --bottom: env(safe-area-inset-bottom, 0px);

  /* 一格：整个画面的尺子，所有东西的大小都是它的倍数（em）。
     小样是 360 宽，合 22.5 格；最矮也要放得下 34 格高。屏幕大，一格就大 */
  --e: min(var(--w) / 22.5, (var(--h) - var(--top) - var(--bottom)) / 34, 20px);

  /* 卡片的大小。玩的画面里，卡片以外的东西（指标、时间、底下的脸和按钮、中间的空隙）
     一共留 15 格高，剩下的都给卡片。屏幕越高卡片越大，但左右要留边，也不能长得太瘦 */
  --deck-h: calc(var(--h) - var(--top) - var(--e) * 15);
  --card-w: min(var(--w) - var(--e) * 3.6, var(--deck-h) / 1.16, var(--e) * 22);
  --card-h: min(var(--deck-h), var(--card-w) * 1.36);

  position: relative;
  width: var(--w);
  height: var(--h);
  overflow: hidden;
  font-size: var(--e);
  background: linear-gradient(180deg, var(--sky-high), var(--sky-low));
  transition:
    --sky-low 1.1s,
    --sky-high 1.1s;
}
@supports (height: 100dvh) {
  .phone {
    --h: 100dvh;
  }
}

/* 屏幕比手机宽（平板、电脑）：在正中间显示一块 390×780 的手机屏 */
@media (min-width: 500px) {
  .phone {
    --w: 390px;
    --h: min(780px, 100vh);
    --top: 12px;
    --bottom: 0px;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    border-radius: 28px;
    box-shadow: 0 20px 60px #00000080;
  }
}

/* 宽屏：天空铺满整个窗口，书在正中间 */
.desk {
  --w: 100vw;
  --h: 100vh;
  /* 一格。整个画面是 80 格宽、45 格高，窗口的宽和高哪个紧就照哪个来，所以书总是完整的 */
  --e: min(var(--w) / 80, var(--h) / 45);

  position: relative;
  width: var(--w);
  height: var(--h);
  overflow: hidden;
  font-size: var(--e);
  background: linear-gradient(180deg, var(--sky-high), var(--sky-low));
  transition:
    --sky-low 1.1s,
    --sky-high 1.1s;
}
@supports (height: 100dvh) {
  .desk {
    --h: 100dvh;
  }
}
</style>
