<script setup>
// 宽屏的“这几天”：像书的目录，一天一行，左右两页平分。收什么、发什么都和 Days.vue 一样。
import { computed } from 'vue'
import Book from './Book.vue'
import Face from './Face.vue'

const props = defineProps({
  cells: { type: Array, required: true },
  trial: { type: Boolean, default: false },
  noMore: { type: Boolean, default: false },
})

const emit = defineEmits(['pick', 'back'])

// 左右两页各放哪几天。index 是第几天，点的时候要带上
const pages = computed(() => {
  const all = props.cells.map((cell, index) => ({ cell, index }))
  const half = Math.ceil(all.length / 2)
  return { left: all.slice(0, half), right: all.slice(half) }
})
</script>

<template>
  <Book class="days">
    <template v-for="(rows, side) in pages" :key="side" #[side]>
      <div class="list">
        <button
          v-for="{ cell, index } in rows"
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
          <span v-else-if="cell.state === 'lost'" class="note">{{ cell.time }} {{ cell.why }}</span>
          <span v-else-if="cell.state === 'today'" class="tag">今天</span>
          <span v-else-if="cell.state === 'missed'" class="tag">补玩</span>
          <span v-else-if="cell.state === 'trial'" class="tag">试玩</span>
          <span v-else class="note">还没到</span>
        </button>

        <p v-if="noMore && side === 'right'" class="no-more">后面的日子还没写，过几天再来看看。</p>
      </div>
    </template>

    <header>
      <h2>这几天</h2>
      <small v-if="trial">试玩，不算进度</small>
    </header>
    <button class="corner" @click="emit('back')">返回</button>
  </Book>
</template>

<style scoped>
header {
  position: absolute;
  left: 5em;
  top: 1em;
  display: flex;
  align-items: baseline;
  gap: 1em;
}
h2 {
  margin: 0;
  font-size: 2.625em;
  line-height: 1.4;
}
small {
  font-size: 1.375em;
  opacity: 0.7;
}

/* 一页放四天。天数多到放不下时，这一页自己能上下滑 */
.list {
  position: absolute;
  inset: 1.2em 1.7em;
  padding: 0.4em;
  overflow-y: auto;
  touch-action: pan-y;
  display: grid;
  gap: 0.75em;
  grid-auto-rows: 7.6em;
  align-content: start;
}

.cell {
  display: flex;
  align-items: center;
  gap: 1.2em;
  padding: 0 1.5em 0 1.1em;
  border-radius: 1.25em;
  background: #f4e3cf;
  /* 按钮自己有个默认字号，不写明就不会跟着窗口变大变小 */
  font-size: 1em;
  touch-action: pan-y;
}
/* 今天那格的框画在里面，外面留给 Tab 键走到时的那一圈 */
.cell.today {
  box-shadow: inset 0 0 0 0.3em var(--ink);
}
.cell:focus-visible {
  outline-color: var(--ink);
}

.date {
  /* 日期有长有短，占一样宽，脸才对得齐 */
  width: 5.2em;
  text-align: left;
  font-size: 1.5625em;
  white-space: nowrap;
  opacity: 0.7;
}

.portrait {
  position: relative;
  flex: none;
  width: 5.875em;
  height: 6.3em;
}
.portrait .face {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 0.1em 0.2em #00000038);
}

/* 提前结束的：灰了，歪着 */
.lost .portrait .face {
  transform: rotate(-11deg);
  filter: grayscale(0.85) brightness(0.9) drop-shadow(0 0.1em 0.2em #00000038);
}
.lost {
  background: #f4e3cfb0;
}

/* 还没到的：一个淡淡的影子，中间一个问号，点不动 */
.locked {
  background: #f4e3cf70;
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
  padding: 0.6em 0 0 0.3em;
  font-size: 2.4em;
  font-weight: 700;
  color: #fffaf2;
}

.note,
.tag {
  margin-left: auto;
  font-size: 1.4375em;
  white-space: nowrap;
}
.locked .note {
  opacity: 0.6;
}
.tag {
  padding: 0.1em 0.8em;
  border-radius: 99em;
  background: var(--ink);
  color: #fff;
  font-weight: 600;
}

.no-more {
  margin: 0;
  align-self: center;
  text-align: center;
  font-size: 1.4375em;
  opacity: 0.75;
}
</style>
