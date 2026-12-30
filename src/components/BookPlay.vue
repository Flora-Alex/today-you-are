<script setup>
// 宽屏的“玩”：左页是画，右页上面是这一格的事、下面是两个选择，选完那里换成结果，再翻一页。
// 这里只管摆放。一天过到哪了、怎么拖、怎么选，都在 Play.vue 里，有动静就发消息回去。
import { computed, ref } from 'vue'
import Book from './Book.vue'
import Meters from './Meters.vue'
import Face from './Face.vue'
import Lines from './Lines.vue'

const props = defineProps({
  day: { type: Object, required: true },
  // 手上这张卡。刚进来、还没发第一张的时候是 null
  card: { type: Object, default: null },
  // 发过几张、这一天一共几张
  cardCount: { type: Number, required: true },
  total: { type: Number, required: true },
  // 四样东西现在各是多少，正想选的那一边会带来的变化
  values: { type: Object, required: true },
  moving: { type: Object, default: null },
  // 脸往哪边看，眼皮盖下来多少
  look: { type: Number, default: 0 },
  lid: { type: Number, default: 0 },
  // 画在放哪段动画、被拖到了哪
  motion: { type: String, default: '' },
  transform: { type: String, default: '' },
  // 正想选哪边
  leaning: { type: String, default: null },
  // 选完以后的那句结果
  sayText: { type: String, default: '' },
  sayShown: { type: Boolean, default: false },
})

const emit = defineEmits([
  'skip', // 点了一下，结果看完了
  'drag-start',
  'drag-move',
  'drag-end',
  'motion-end', // 画的动画放完了
  'pick', // 点了一个选择：'L' 或 'R'，和那一下点击
  'hover', // 鼠标停在哪个选择上，离开是 null
])

// 出结果的时候两个选择藏起来了，翻页的时候被纸盖着。看不见，就不让 Tab 键走过去
const turning = ref(false)
const pickTab = computed(() => (props.sayShown || turning.value ? -1 : 0))

// 脸趴在书后面，正好露到眼睛下面一点。书上面有 6.7 格高的空，
// 每张脸的眼睛高低不一样，所以照眼睛的位置定脸的大小（脸的画是 110 宽）
const faceWidth = computed(() => {
  const underEyes = props.day.eyes.at[0][1] + 15
  return (6.7 / underEyes) * 110 + 'em'
})
</script>

<template>
  <Book
    class="play"
    :class="{ night: card && card.night }"
    aside
    :page="cardCount"
    @turning="turning = $event"
    aria-label="点选择做决定，也可以按键盘左右键"
    @pointerdown="emit('skip')"
  >
    <template #behind>
      <Face class="me" :style="{ width: faceWidth }" :day="day" :look="look" :lid="lid" />
      <Meters class="marks" tabs :meters="day.meters" :values="values" :moving="moving" />
    </template>

    <template #left>
      <template v-if="card">
        <div class="time">{{ card.t }}</div>
        <!-- 选完以后手机上的卡片会飞走（fly），书上的画留在原处，只是弹回来 -->
        <div
          :key="cardCount"
          class="photo"
          :class="motion === 'fly' ? 'back' : motion"
          :style="{ transform: motion === 'fly' ? '' : transform }"
          @pointerdown="emit('drag-start', $event)"
          @pointermove="emit('drag-move', $event)"
          @pointerup="emit('drag-end')"
          @pointercancel="emit('drag-end')"
          @animationend.self="emit('motion-end')"
        >
          <svg viewBox="0 0 260 160" aria-hidden="true" v-html="day.art[card.art]"></svg>
        </div>
        <div class="count">第 {{ cardCount }} 张，共 {{ total }} 张</div>
      </template>
    </template>

    <template #right>
      <div v-if="card" class="choice" :class="{ saying: sayShown }">
        <p class="question"><Lines :text="card.q" /></p>
        <hr />

        <button
          class="pick left"
          :tabindex="pickTab"
          :class="{ on: leaning === 'L' }"
          @click="emit('pick', 'L', $event)"
          @pointerenter="emit('hover', 'L')"
          @pointerleave="emit('hover', null)"
        >
          <Lines :text="card.L.label" />
          <kbd aria-hidden="true">←</kbd>
        </button>
        <button
          class="pick right"
          :tabindex="pickTab"
          :class="{ on: leaning === 'R' }"
          @click="emit('pick', 'R', $event)"
          @pointerenter="emit('hover', 'R')"
          @pointerleave="emit('hover', null)"
        >
          <Lines :text="card.R.label" />
          <kbd aria-hidden="true">→</kbd>
        </button>

        <div class="say" aria-live="polite"><Lines :text="sayText" /></div>
        <div class="next" aria-hidden="true"><kbd>空格</kbd>接着走</div>
      </div>
    </template>
  </Book>
</template>

<style scoped>
/* 趴在书后面，只露出头顶和眼睛 */
.me {
  position: absolute;
  left: 18.4em;
  top: 0.1em;
  transform: translateX(-50%);
  filter: drop-shadow(0 0.1em 0.35em #00000030);
}

/* 四样东西：书右边伸出来的四张标签 */
.marks {
  position: absolute;
  left: 72em;
  top: 9.1em;
}

/* ———— 左页 ———— */
.time {
  position: absolute;
  left: 0.9em;
  top: 0.9em;
  font-size: 2.5em;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.photo {
  position: absolute;
  left: 1.75em;
  top: 7em;
  width: 31.5em;
  border-radius: 1.125em;
  overflow: hidden;
  /* 有的画底色和书页差不多，靠这圈淡影子看出边 */
  box-shadow: 0 0.1em 0.5em #2d23202e;
  cursor: grab;
  touch-action: none;
  /* 压在中缝的影子上面 */
  z-index: 1;
}
.photo:active {
  cursor: grabbing;
}
.photo svg {
  display: block;
  width: 100%;
  aspect-ratio: 260 / 160;
}
.photo.in {
  animation: appear 0.32s;
}
.photo.hint {
  animation: nudge 1.5s 0.5s ease-in-out 2;
}
.photo.back {
  transition: transform 0.28s cubic-bezier(0.2, 1.4, 0.4, 1);
}

.count {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 1.5em;
  text-align: center;
  font-size: 1.375em;
  opacity: 0.7;
}

/* ———— 右页 ———— */
.question {
  position: absolute;
  left: 1.3em;
  right: 0.9em;
  top: 1.5em;
  height: 6em;
  margin: 0;
  display: grid;
  align-content: center;
  font-size: 2.3125em;
  line-height: 1.5;
  transition: opacity 0.25s;
}
.saying .question {
  opacity: 0.45;
}

hr {
  position: absolute;
  left: 3em;
  right: 2.5em;
  top: 18.4em;
  margin: 0;
  border: 0;
  border-top: 0.19em dashed #2d232030;
}

.pick {
  position: absolute;
  top: 11.3em;
  width: 7.8em;
  height: 6.75em;
  padding: 0 0.3em;
  border-radius: 0.9em;
  background: #f4e3cf;
  font-size: 1.8125em;
  font-weight: 600;
  line-height: 1.35;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.6em;
  transition:
    transform 0.15s,
    background 0.15s,
    opacity 0.2s;
}
.pick.left {
  left: 1.6em;
}
.pick.right {
  left: 10.05em;
}
.pick.on {
  background: var(--ink);
  color: #fff;
  transform: translateY(-0.17em);
}
.pick:focus-visible {
  outline-color: var(--ink);
}
.saying .pick {
  opacity: 0;
  pointer-events: none;
}

/* 选完以后的那句话，换到两个选择原来的地方 */
.say {
  position: absolute;
  left: 1.55em;
  right: 0.9em;
  top: 10em;
  height: 6.3em;
  display: grid;
  align-content: center;
  /* 一行放得下 15 个字，台词里最长的一小段正好 15 个 */
  font-size: 1.9375em;
  line-height: 1.5;
  opacity: 0;
  transition: opacity 0.25s;
  pointer-events: none;
}
.saying .say {
  opacity: 1;
  transition-delay: 0.15s;
}

.next {
  position: absolute;
  right: 1.8em;
  bottom: 1.1em;
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-size: 1.375em;
  opacity: 0;
  transition: opacity 0.25s;
}
.saying .next {
  opacity: 0.7;
}
.next kbd {
  font-size: 0.85em;
}

@keyframes appear {
  from {
    opacity: 0;
  }
}
@keyframes nudge {
  0%,
  100% {
    transform: none;
  }
  25% {
    transform: translateX(-1.6em) rotate(-2deg);
  }
  70% {
    transform: translateX(1.6em) rotate(2deg);
  }
}
</style>
