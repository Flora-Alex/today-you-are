<script setup>
// 这几天：每天一格，当过谁、怎么结束的，错过的从这里补玩。
import Face from './Face.vue'

defineProps({
  // 每天一格：
  // { day, date: '12 月 25 日', isToday, state, time: '15:30', why: '力气见底' }
  // state 是这几种之一：
  //   won 撑到最后 / lost 提前结束 / today 今天还没玩 / missed 错过了能补玩
  //   trial 试玩时提前打开的 / locked 还没到
  cells: { type: Array, required: true },
  // 是不是试玩（网址带 ?all）
  trial: { type: Boolean, default: false },
  // 写好的日子是不是都开完了
  noMore: { type: Boolean, default: false },
})

const emit = defineEmits([
  'pick', // 点了某一天，带上是第几天
  'back', // 回去
])
</script>

<template>
  <div class="days screen">
    <header>
      <h2>这几天</h2>
      <small v-if="trial">试玩，不算进度</small>
      <button class="back" @click="emit('back')">返回</button>
    </header>

    <div class="grid">
      <button
        v-for="(cell, index) in cells"
        :key="cell.day.id"
        class="cell"
        :class="[cell.state, { today: cell.isToday }]"
        :disabled="cell.state === 'locked'"
        @click="emit('pick', index)"
      >
        <span class="date">{{ cell.date }}</span>

        <span class="portrait">
          <Face :day="cell.day" :shadow="cell.state === 'locked'" />
          <span v-if="cell.state === 'locked'" class="question">？</span>
        </span>

        <span v-if="cell.state === 'won'" class="note">撑到最后</span>
        <span v-else-if="cell.state === 'lost'" class="note">
          <span>{{ cell.time }}</span>
          <span>{{ cell.why }}</span>
        </span>
        <span v-else-if="cell.state === 'today'" class="tag">今天</span>
        <span v-else-if="cell.state === 'missed'" class="tag">补玩</span>
        <span v-else-if="cell.state === 'trial'" class="tag">试玩</span>
        <span v-else class="note">还没到</span>
      </button>
    </div>

    <p v-if="noMore" class="no-more">后面的日子还没写，过几天再来看看。</p>
  </div>
</template>

<style scoped>
.days {
  padding: calc(var(--top) + 1.4em) 1.1em calc(var(--bottom) + 1.2em);
}

header {
  display: flex;
  align-items: center;
  gap: 0.7em;
  margin: 0 0.3em 1.1em;
}
h2 {
  margin: 0;
  font-size: 1.375em;
  line-height: 1.4;
}
small {
  font-size: 0.8125em;
  opacity: 0.7;
}
.back {
  margin-left: auto;
  padding: 0.45em 0.95em;
  border-radius: 99em;
  background: #ffffff8c;
  font-size: 0.8125em;
  font-weight: 600;
}

/* 一排三格。天数多到放不下时，只有这一块能上下滑 */
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.6em;
  align-content: start;
  min-height: 0;
  overflow-y: auto;
  touch-action: pan-y;
  /* 给今天那格的外框和阴影留出地方，不然会被裁掉 */
  padding: 0.25em;
  margin: -0.25em;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35em;
  min-height: 9.2em;
  padding: 0.7em 0.2em 0.6em;
  border-radius: 1.1em;
  background: #fffaf2d9;
  touch-action: pan-y;
}
.cell.today {
  box-shadow: 0 0 0 0.16em var(--ink);
}

.date {
  font-size: 0.8125em;
  opacity: 0.7;
}

.portrait {
  position: relative;
  width: 3.9em;
  height: 4.2em;
}
.portrait .face {
  width: 100%;
  height: 100%;
  /* 一圈淡淡的影子：鬼是白的，没有影子在浅色的格子上看不清 */
  filter: drop-shadow(0 0.1em 0.2em #00000038);
}

/* 提前结束的：灰了，歪着 */
.lost .portrait .face {
  transform: rotate(-11deg);
  filter: grayscale(0.85) brightness(0.9) drop-shadow(0 0.1em 0.2em #00000038);
}
.lost {
  background: #fffaf299;
}

/* 还没到的：一个淡淡的影子，中间一个问号，点不动 */
.locked {
  background: #fffaf259;
  cursor: default;
}
.locked .portrait .face {
  filter: brightness(0);
  opacity: 0.2;
}
.question {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding-top: 0.9em;
  font-size: 1.5em;
  font-weight: 700;
  color: #fffaf2;
}

.note {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  column-gap: 0.35em;
  font-size: 0.8125em;
  line-height: 1.45;
}
.locked .note {
  opacity: 0.6;
}

/* 还能玩的，用一个小标签招呼你 */
.tag {
  padding: 0.15em 0.8em;
  border-radius: 99em;
  background: var(--ink);
  color: #fff;
  font-size: 0.8125em;
  font-weight: 600;
  line-height: 1.5;
}

.no-more {
  margin: 1.2em 0 0;
  text-align: center;
  font-size: 0.875em;
  opacity: 0.75;
}
</style>
