<script setup>
// 宽屏的结局：左页是脸，右页是这一天怎么收场的、明天是谁、接下来能去哪。收什么、发什么都和 Ending.vue 一样。
import { computed } from 'vue'
import { endingText, winText } from '../game.js'
import Book from './Book.vue'
import Face from './Face.vue'
import Lines from './Lines.vue'

const props = defineProps({
  day: { type: Object, required: true },
  result: { type: Object, required: true },
  isToday: { type: Boolean, default: true },
  tomorrow: { type: Object, default: null },
  waiting: { type: Object, default: null },
})

const emit = defineEmits(['again', 'days', 'play'])

// 提前结束才有：{ why: '力气见底', end: '你停在四楼半……' }
const early = computed(() => {
  if (!props.result.end) {
    return null
  }
  return endingText(props.day, props.result.end)
})
</script>

<template>
  <Book class="ending">
    <template #left>
      <div class="dusk"><Face class="hero" :class="{ fell: early }" :day="day" /></div>
    </template>

    <template #right>
      <div class="words">
        <template v-if="early">
          <h2>{{ result.time }}，这一天提前结束了</h2>
          <p class="why">{{ early.why }}</p>
          <p class="text"><Lines :text="early.end" /></p>
        </template>
        <template v-else>
          <h2>这一天，你撑到了最后</h2>
          <p class="text"><Lines :text="winText(day, result.best)" /></p>
        </template>

        <!-- 明天是谁：只给看一个影子 -->
        <div v-if="tomorrow" class="after">
          <Face class="shape" :day="tomorrow" shadow />
          <span>
            明天你是：<b>{{ tomorrow.name }}</b>
          </span>
        </div>
        <p v-else-if="!waiting" class="after">后面的日子还没写，过几天再来看看。</p>
        <div v-else class="after none"></div>

        <!-- 有开了还没玩的，最显眼的按钮带你去；没有，就去看这几天 -->
        <div class="buttons">
          <button v-if="waiting" class="main-button wide" @click="emit('play', waiting.index)">
            去玩 {{ waiting.date }}那天
          </button>
          <button v-else class="main-button" @click="emit('days')">看看这几天</button>
          <button class="other" @click="emit('again')">{{ isToday ? '今天' : '这一天' }}再来一次</button>
          <button v-if="waiting" class="other" @click="emit('days')">看看这几天</button>
        </div>
      </div>
    </template>
  </Book>
</template>

<style scoped>
/* 天黑了：窗口和左页都是这一个颜色 */
.ending,
.dusk {
  background: linear-gradient(180deg, #1d2547, #5a4a78 70%, #c98a7a);
}
.dusk {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: 0.875em 0 0 0.875em;
}
.hero {
  width: 20.6em;
  height: 22.1em;
  filter: drop-shadow(0 0.6em 1em #00000040);
}
/* 提前结束：歪着，灰了 */
.hero.fell {
  transform: rotate(-11deg);
  filter: grayscale(0.55) brightness(0.9);
}

.words {
  position: absolute;
  inset: 2.2em 1.5em 1.4em 2.6em;
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 0;
  font-size: 2.5em;
  line-height: 1.35;
  white-space: nowrap;
}
.why {
  margin: 0.2em 0 0;
  font-size: 1.5625em;
  line-height: 1.5;
  opacity: 0.75;
}
.text {
  margin: 0.4em 0 0;
  /* 一行放得下 17 个字，结局里最长的一小段正好 17 个 */
  font-size: 1.8125em;
  line-height: 1.55;
}

.after {
  margin: auto 0 0;
  padding-top: 0.6em;
  border-top: 0.12em dashed #2d232030;
  display: flex;
  align-items: center;
  gap: 0.75em;
  font-size: 1.5em;
  line-height: 1.5;
}
.after.none {
  border: 0;
}
.shape {
  flex: none;
  width: 2.8em;
  height: 3em;
  opacity: 0.3;
}
/* 名字太长时整个挪到下一行，不从中间断开 */
.after b {
  display: inline-block;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 0.75em;
  margin-top: 1em;
}
.main-button {
  width: auto;
  padding: 0.7em 1.35em;
  border-radius: 0.8em;
  font-size: 1.6875em;
}
.main-button.wide {
  width: 100%;
}
.other {
  padding: 0.65em 0.9em;
  background: none;
  font-size: 1.5em;
  font-weight: 600;
  opacity: 0.85;
}
.wide ~ .other {
  flex: 1;
}
.main-button:focus-visible,
.other:focus-visible {
  outline-color: var(--ink);
}
</style>
