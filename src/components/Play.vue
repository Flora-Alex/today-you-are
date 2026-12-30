<script setup>
// 玩：一张一张发卡，往左或往右选，直到这一天结束。
// 规则都在 game.js，这里只管手指怎么拖、卡片怎么动、结果怎么显示。
// 宽屏上换成一本书来摆，在 BookPlay.vue。这一天过到哪了都记在这里，所以玩到一半换摆法，进度不会丢。
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { startValues, findCard, applyChoice, bestMeter } from '../game.js'
import Meters from './Meters.vue'
import Face from './Face.vue'
import Lines from './Lines.vue'
import BookPlay from './BookPlay.vue'

const props = defineProps({
  // 这一天的内容
  day: { type: Object, required: true },
  // 前几天留下的事：{ 'lift.broke': true, … }
  world: { type: Object, required: true },
  // 要不要让第一张卡左右晃一下，提示能滑
  showHint: { type: Boolean, default: false },
  // 是不是宽屏，要不要摆成一本书
  book: { type: Boolean, default: false },
})

const emit = defineEmits([
  'sky', // 换了一张卡，天色跟着变
  'hint-seen', // 提示看过了，以后不用再晃
  'done', // 这一天结束了
])

// ———— 这一天过到哪了 ————
const values = ref(startValues(props.day)) // 四样东西现在各是多少
const flags = ref({}) // 今天做过的、后面会找上门的事
const step = ref(0) // 走到第几格
const card = ref(null) // 手上这张卡
const cardCount = ref(0) // 发过几张。每发一张加一，Vue 才知道该换一张新卡片上来

// 这一天一共几张。有的格只有碰上前几天的事才发卡，没碰上的不算
const total = computed(() => {
  return props.day.cards.filter((cards) => {
    return cards.some((one) => !one.if || props.world[one.if])
  }).length
})

// ———— 画面上看得见的 ————
const cardMotion = ref('') // 卡片在放哪段动画：in 发出来、hint 晃一下、back 弹回去、fly 飞走
const cardTransform = ref('') // 卡片被拖到哪、转了多少
const leaning = ref(null) // 正想选哪边：'L'、'R'，没想好是 null
const look = ref(0) // 脸往哪边看
const sayText = ref('') // 选完以后的那句结果
const sayShown = ref(false)
const deckBox = ref(null) // 放卡片的那块地方，要量它有多宽

// ———— 不用画出来的，普通变量就够 ————
let busy = true // 卡片飞走以后、下一张发出来之前，不接受新的选择
let drag = null // 手指正拖着：{ startX, dx }
let afterSay = null // 结果文字显示期间，记着接下来要做的事
let sayTimer = 0
let skipFrom = 0 // 刚选完的一小会儿不能跳过，免得连点两下看不到结果
let quietUntil = 0 // 跳过结果的那一下，不能顺手点中按钮把下一张也选了
let hintSeen = !props.showHint

// 拖过这么远才算数，没过就弹回去
const DRAG_TO_CHOOSE = 70
// 拖过这么远就开始提示哪几样会动
const DRAG_TO_PREVIEW = 24

// 正想选的那一边会带来的变化，交给指标去画小点
const moving = computed(() => {
  if (!leaning.value || !card.value) {
    return null
  }
  return card.value[leaning.value].fx
})

// 猫的眼皮：太困了耷拉下来，睡太饱了也眯着
const lidHeight = computed(() => {
  if (!props.day.lid) {
    return 0
  }
  const amount = values.value[props.day.lid.meter]
  if (amount < 30) {
    return 15
  }
  if (amount > 75) {
    return 11
  }
  return 0
})

// 发下一张卡。没有卡了，就是撑到了最后
function deal() {
  const found = findCard(props.day, step.value, flags.value, props.world)
  if (!found) {
    finish(null)
    return
  }
  step.value = found.step
  card.value = found.card
  cardCount.value++
  cardMotion.value = 'in'
  cardTransform.value = ''
  leaning.value = null
  sayShown.value = false
  emit('sky', found.card)
  busy = false
}

// 选了一边：卡片飞走，数值变化，显示结果，过一会儿自动往下走
function choose(side) {
  if (busy) {
    return
  }
  busy = true
  drag = null
  leaning.value = null
  skipFrom = performance.now() + 400
  markHintSeen()

  const direction = side === 'L' ? -1 : 1
  // 宽屏上没有卡片要飞，随便给个数：万一这时候窗口变窄，换上来的是一张已经飞走的卡片
  const far = deckBox.value ? deckBox.value.offsetWidth + 80 : 400
  cardMotion.value = 'fly'
  cardTransform.value = `translate(${direction * far}px, 30px) rotate(${direction * 24}deg)`
  look.value = direction * 60

  const option = card.value[side]
  if (option.set) {
    flags.value[option.set] = true
  }
  const result = applyChoice(values.value, option)
  values.value = result.values
  step.value++

  sayText.value = option.say
  sayShown.value = true
  afterSay = () => {
    look.value = 0
    if (result.end) {
      finish(result.end)
    } else {
      deal()
    }
  }
  // 话越长，留给人看的时间越长
  sayTimer = setTimeout(next, 1100 + option.say.length * 70)
}

// 结果看完了，往下走。时间到了会自己走，点一下也能提前走
function next() {
  if (!afterSay) {
    return
  }
  clearTimeout(sayTimer)
  const todo = afterSay
  afterSay = null
  quietUntil = performance.now() + 350
  todo()
}

// 点按钮、按键盘来选。跳过结果的那一下点击，可能正好落在按钮上，所以刚跳过的一小会儿不算数。
// 拖动不用拦：拖是新卡出来以后才开始的，不会是顺手带出来的
function chooseByPress(side, event) {
  // 鼠标点过的按钮会一直占着键盘，下次按空格就成了又选它一次，所以点完就放开。
  // detail 是连点了几下，用键盘按出来的是 0，那种不放开，不然 Tab 键又得从头走
  if (event && event.detail > 0) {
    event.currentTarget.blur()
  }
  if (performance.now() < quietUntil) {
    return
  }
  choose(side)
}

function skipSay() {
  if (afterSay && performance.now() > skipFrom) {
    next()
  }
}

// 这一天结束。end 是 null 就是撑到了最后
function finish(end) {
  sayShown.value = false
  emit('done', {
    time: card.value.t,
    end: end,
    flags: Object.keys(flags.value),
    best: bestMeter(props.day, values.value),
  })
}

function markHintSeen() {
  if (!hintSeen) {
    hintSeen = true
    emit('hint-seen')
  }
}

// 卡片发出来的动画放完了：没看过提示的，接着晃一下
function onCardAnimationEnd() {
  if (cardMotion.value === 'in' && !hintSeen) {
    cardMotion.value = 'hint'
    markHintSeen()
  } else if (cardMotion.value === 'in' || cardMotion.value === 'hint') {
    cardMotion.value = ''
  }
}

// ———— 拖 ————
function startDrag(event) {
  if (busy) {
    return
  }
  drag = { startX: event.clientX, dx: 0 }
  // 手指滑出卡片以外，也接着算这一次拖动
  try {
    event.currentTarget.setPointerCapture(event.pointerId)
  } catch (error) {
    // 有的浏览器不让抓，不抓也能拖
  }
  cardMotion.value = ''
}

function moveDrag(event) {
  if (!drag || busy) {
    return
  }
  const dx = event.clientX - drag.startX
  drag.dx = dx
  // 往旁边拖的时候稍微往下沉、跟着转一点，像捏着一张真的卡片
  cardTransform.value = `translate(${dx}px, ${Math.abs(dx) / 14}px) rotate(${dx / 16}deg)`
  look.value = dx
  if (dx < -DRAG_TO_PREVIEW) {
    leaning.value = 'L'
  } else if (dx > DRAG_TO_PREVIEW) {
    leaning.value = 'R'
  } else {
    leaning.value = null
  }
}

function endDrag() {
  if (!drag || busy) {
    return
  }
  const dx = drag.dx
  drag = null
  if (Math.abs(dx) > DRAG_TO_CHOOSE) {
    choose(dx < 0 ? 'L' : 'R')
    return
  }
  cardMotion.value = 'back'
  cardTransform.value = ''
  leaning.value = null
  look.value = 0
}

// ———— 两边的按钮 ————
function hoverPick(side) {
  if (busy || drag) {
    return
  }
  leaning.value = side
  look.value = side === 'L' ? -50 : 50
}

function leavePick() {
  if (busy || drag) {
    return
  }
  leaning.value = null
  look.value = 0
}

// 书上的两个选择：鼠标停上去、离开
function hoverChoice(side) {
  if (side) {
    hoverPick(side)
  } else {
    leavePick()
  }
}

// ———— 键盘：左右键选，空格或回车往下走 ————
function onKey(event) {
  // 和这几个键一起按的，是浏览器自己的快捷键
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return
  }
  let side = null
  if (event.key === 'ArrowLeft') {
    side = 'L'
  }
  if (event.key === 'ArrowRight') {
    side = 'R'
  }
  const isGo = event.key === ' ' || event.key === 'Enter'
  if (!side && !isGo) {
    return
  }
  // 还没选的时候，空格和回车留给 Tab 键走到的那个按钮
  if (isGo && !afterSay) {
    return
  }
  event.preventDefault()
  // 按着不放会一直发，只认第一下，不然一天一眨眼就过完了
  if (event.repeat) {
    return
  }
  if (afterSay) {
    skipSay()
  } else {
    chooseByPress(side)
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  deal()
})

// 中途离开这个画面时，把还在等的东西收干净
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(sayTimer)
})
</script>

<template>
  <BookPlay
    v-if="book"
    :day="day"
    :card="card"
    :card-count="cardCount"
    :total="total"
    :values="values"
    :moving="moving"
    :look="look"
    :lid="lidHeight"
    :motion="cardMotion"
    :transform="cardTransform"
    :leaning="leaning"
    :say-text="sayText"
    :say-shown="sayShown"
    @skip="skipSay"
    @drag-start="startDrag"
    @drag-move="moveDrag"
    @drag-end="endDrag"
    @motion-end="onCardAnimationEnd"
    @pick="chooseByPress"
    @hover="hoverChoice"
  />

  <div
    v-else
    class="play screen"
    :class="{ night: card && card.night }"
    aria-label="左右滑动卡片做决定，也可以按键盘左右键"
    @pointerdown="skipSay"
  >
    <Meters class="top" :meters="day.meters" :values="values" :moving="moving" :night="Boolean(card && card.night)" />

    <div class="time">{{ card ? card.t : '' }}</div>

    <div class="table">
      <div
        ref="deckBox"
        class="deck"
        @pointerdown="startDrag"
        @pointermove="moveDrag"
        @pointerup="endDrag"
        @pointercancel="endDrag"
      >
        <div
          v-if="card"
          :key="cardCount"
          class="card"
          :class="cardMotion"
          :style="{ transform: cardTransform }"
          @animationend.self="onCardAnimationEnd"
        >
          <svg viewBox="0 0 260 160" aria-hidden="true" v-html="day.art[card.art]"></svg>
          <p><Lines :text="card.q" /></p>
        </div>
      </div>

      <div class="say" :class="{ on: sayShown }" aria-live="polite">
        <Lines :text="sayText" />
      </div>
    </div>

    <div class="foot">
      <button
        v-if="card"
        class="pick left"
        :class="{ on: leaning === 'L' }"
        @click="chooseByPress('L', $event)"
        @pointerenter="hoverPick('L')"
        @pointerleave="leavePick"
      >
        {{ card.L.label }}
      </button>

      <Face class="me" :day="day" :look="look" :lid="lidHeight" />

      <button
        v-if="card"
        class="pick right"
        :class="{ on: leaning === 'R' }"
        @click="chooseByPress('R', $event)"
        @pointerenter="hoverPick('R')"
        @pointerleave="leavePick"
      >
        {{ card.R.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.play {
  padding-top: var(--top);
  /* 这个画面没有自己的底色，透出后面的天空 */
  animation: none;
}

.top {
  margin: 0 1em;
}

.time {
  height: 1.6em;
  margin-top: 0.5em;
  text-align: center;
  font-size: 0.8125em;
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}
.night .time {
  color: #fff;
  opacity: 0.9;
}

/* 中间这块把剩下的高度都占了，卡片放在正中 */
.table {
  flex: 1;
  min-height: 0;
  position: relative;
  display: grid;
  place-items: center;
}

.deck {
  position: relative;
  width: var(--card-w);
  height: var(--card-h);
  /* 卡片里的字跟着卡片的宽度变大变小 */
  font-size: calc(var(--card-w) * 0.063);
}

.card {
  position: absolute;
  inset: 0;
  background: #fffaf2;
  border-radius: 1.3em;
  overflow: hidden;
  cursor: grab;
  box-shadow: 0 0.6em 1.5em #0000002e;
  display: flex;
  flex-direction: column;
  will-change: transform;
}
.card.in {
  animation: deal 0.32s cubic-bezier(0.2, 1.2, 0.4, 1);
}
.card.hint {
  animation: hint 1.5s 0.5s ease-in-out 2;
}
.card.back {
  transition: transform 0.28s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.card.fly {
  transition:
    transform 0.34s ease-in,
    opacity 0.34s;
  opacity: 0;
}

/* 画是 260×160 的，宽度撑满卡片，高度按比例来 */
.card svg {
  display: block;
  width: 100%;
  aspect-ratio: 260 / 160;
  flex: none;
}

.card p {
  flex: 1;
  margin: 0;
  padding: 0.6em 1.2em;
  font-size: 1em;
  line-height: 1.6;
  display: grid;
  align-content: center;
}

/* 选完以后的那句话，显示在卡片原来的位置 */
.say {
  position: absolute;
  left: 2.1em;
  right: 2.1em;
  top: 50%;
  transform: translateY(-60%);
  text-align: center;
  font-size: 1.125em;
  line-height: 1.7;
  opacity: 0;
  transition: opacity 0.25s;
  pointer-events: none;
}
/* 出现时晚 0.2 秒：等卡片飞出去再淡进来，不然字会压在卡片上。收起来的时候不等 */
.say.on {
  opacity: 1;
  transition-delay: 0.2s;
}
.night .say {
  color: #fff;
}

/* 最下面一排：左按钮、脸、右按钮 */
.foot {
  position: relative;
  height: 6.9em;
  flex: none;
}

.pick {
  position: absolute;
  /* 有底部横条的手机，按钮要让到横条上面 */
  bottom: max(1.25em, calc(var(--bottom) + 0.4em));
  width: 7.2em;
  min-height: 3.75em;
  padding: 0.5em;
  border-radius: 1.05em;
  background: #ffffffb8;
  font-size: 0.9375em;
  font-weight: 600;
  line-height: 1.35;
  text-wrap: balance;
  transition:
    transform 0.15s,
    background 0.15s;
}
.pick.left {
  left: 0.9em;
}
.pick.right {
  right: 0.9em;
}
.pick.on {
  background: var(--ink);
  color: #fff;
  transform: translateY(-0.4em) scale(1.05);
}

/* 脸从屏幕底边探出来 */
.me {
  position: absolute;
  left: 50%;
  bottom: -0.5em;
  width: 6.875em;
  height: 7.375em;
  margin-left: -3.4375em;
  /* 一圈淡淡的影子：鬼是白的，白天的浅底色上没有影子就看不清 */
  filter: drop-shadow(0 0.1em 0.35em #00000030);
}

@keyframes deal {
  from {
    transform: translateY(40px) scale(0.92);
    opacity: 0;
  }
}
@keyframes hint {
  0%,
  100% {
    transform: none;
  }
  25% {
    transform: translateX(-26px) rotate(-3deg);
  }
  70% {
    transform: translateX(26px) rotate(3deg);
  }
}
</style>
