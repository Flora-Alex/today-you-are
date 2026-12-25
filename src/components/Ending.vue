<script setup>
// 结局：这一天怎么收场的，明天是谁，接下来能去哪。
import { computed } from 'vue'
import { endingText, winText } from '../game.js'
import Face from './Face.vue'
import Lines from './Lines.vue'

const props = defineProps({
  // 刚玩完的这一天
  day: { type: Object, required: true },
  // 怎么结束的：{ time: '15:30', end: { meter, side } 或 null, best: 'fame' }
  result: { type: Object, required: true },
  // 刚玩的是不是今天。补玩的不是
  isToday: { type: Boolean, default: true },
  // 明天的内容。还没写到明天就是 null
  tomorrow: { type: Object, default: null },
  // 已经开了、还没玩的一天：{ index, date }，没有就是 null
  waiting: { type: Object, default: null },
})

const emit = defineEmits([
  'again', // 这一天再来一次
  'days', // 看看这几天
  'play', // 去玩另一天，带上是第几天
])

// 提前结束才有：{ why: '力气见底', end: '你停在四楼半……' }
const early = computed(() => {
  if (!props.result.end) {
    return null
  }
  return endingText(props.day, props.result.end)
})

const win = computed(() => winText(props.day, props.result.best))
</script>

<template>
  <div class="ending screen">
    <template v-if="early">
      <h2>{{ result.time }}，这一天提前结束了</h2>
      <p class="small">{{ early.why }}</p>
      <p><Lines :text="early.end" /></p>
    </template>
    <template v-else>
      <h2>这一天，你撑到了最后</h2>
      <p><Lines :text="win" /></p>
    </template>

    <Face class="hero" :class="{ fell: early }" :day="day" />

    <!-- 明天是谁：只给看一个影子 -->
    <div v-if="tomorrow" class="tomorrow">
      <Face class="shape" :day="tomorrow" shadow />
      <span>
        明天你是：<b>{{ tomorrow.name }}</b>
      </span>
    </div>
    <p v-else-if="!waiting" class="small no-more">后面的日子还没写，过几天再来看看。</p>

    <!-- 有开了还没玩的，最显眼的按钮带你去；没有，就去看这几天 -->
    <button v-if="waiting" class="main-button" @click="emit('play', waiting.index)">
      去玩 {{ waiting.date }}那天
    </button>
    <button v-else class="main-button" @click="emit('days')">看看这几天</button>

    <div class="others">
      <button @click="emit('again')">{{ isToday ? '今天' : '这一天' }}再来一次</button>
      <button v-if="waiting" @click="emit('days')">看看这几天</button>
    </div>
  </div>
</template>

<style scoped>
.ending {
  padding: calc(var(--top) + 2.25em) 1.75em calc(var(--bottom) + 0.9em);
  background: linear-gradient(180deg, #1d2547, #5a4a78 70%, #c98a7a);
  color: #fff7ea;
  line-height: 1.75;
}

h2 {
  margin: 0 0 0.2em;
  font-size: 1.375em;
  line-height: 1.4;
  text-wrap: balance;
}

p {
  margin: 0 0 0.6em;
}

.small {
  font-size: 0.875em;
  opacity: 0.8;
}

/* 脸占中间，上下的空白平分。屏幕矮的时候它先缩 */
.hero {
  flex: 0 1 9.125em;
  min-height: 3em;
  width: 8.5em;
  margin: auto;
  filter: drop-shadow(0 0.6em 1em #00000040);
}
/* 提前结束：歪着，灰了 */
.hero.fell {
  transform: rotate(-11deg);
  filter: grayscale(0.55) brightness(0.9);
}

.tomorrow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.7em;
  margin: 0 0 0.9em;
  font-size: 0.9375em;
  line-height: 1.5;
}
/* 深色的底上，影子要是浅的：先压成黑的，再反成白的，最后调淡 */
.tomorrow .shape {
  flex: none;
  width: 2.8em;
  height: 3em;
  filter: brightness(0) invert(1);
  opacity: 0.45;
}
/* 名字太长时整个挪到下一行，不从中间断开 */
.tomorrow b {
  display: inline-block;
}

.no-more {
  text-align: center;
  margin-bottom: 0.9em;
}

.main-button {
  background: #ffcf70;
  color: var(--ink);
}

.others {
  display: flex;
  justify-content: center;
}
.others button {
  flex: 1;
  padding: 0.8em 0.4em;
  background: none;
  color: #fff7ea;
  font-size: 0.9375em;
  font-weight: 600;
  opacity: 0.85;
}
</style>
