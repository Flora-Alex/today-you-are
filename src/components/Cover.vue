<script setup>
// 封面：告诉你这一天是谁，按一下开始。
import Face from './Face.vue'

defineProps({
  // 这一天的内容
  day: { type: Object, required: true },
  // 这一天的日期，比如 “12 月 25 日”
  date: { type: String, required: true },
  // 是不是今天。补玩前几天的时候不是
  isToday: { type: Boolean, default: true },
  // 这一天玩过没有
  played: { type: Boolean, default: false },
  // 这一天是不是从夜里开始的。是的话底色深，字要换成白的
  night: { type: Boolean, default: false },
})

const emit = defineEmits([
  'start', // 开始这一天
  'days', // 去看“这几天”
])
</script>

<template>
  <div class="cover screen" :class="{ night: night }">
    <button class="to-days" @click="emit('days')">这几天</button>

    <small>{{ date }}，{{ isToday ? '今天' : '那天' }}你是</small>
    <!-- 名字长的那几天，内容里用 title 写明了分成哪几行，照着一项一行；没写的就直接显示名字 -->
    <h1 v-if="day.title">
      <span v-for="line in day.title" :key="line" class="line">{{ line }}</span>
    </h1>
    <h1 v-else>{{ day.name }}</h1>

    <Face class="big" :day="day" />

    <div class="chips">
      <span v-for="meter in day.meters" :key="meter.key" :style="{ '--color': meter.color }">
        {{ meter.name }}
      </span>
    </div>

    <button class="main-button" @click="emit('start')">
      {{ played ? '这一天再来一次' : '开始这一天' }}
    </button>
  </div>
</template>

<style scoped>
.cover {
  padding: calc(var(--top) + 3.2em) 1.75em calc(var(--bottom) + 1.5em);
  align-items: center;
  text-align: center;
}

/* 右上角的小按钮 */
.to-days {
  position: absolute;
  top: calc(var(--top) + 0.5em);
  right: 1.1em;
  padding: 0.45em 0.95em;
  border-radius: 99em;
  background: #ffffff8c;
  font-size: 0.8125em;
  font-weight: 600;
}

small {
  font-size: 0.875em;
  opacity: 0.75;
}
.night small,
.night h1 {
  color: #fff;
}
.night small {
  opacity: 0.9;
}

h1 {
  margin: 0.15em 0 0;
  font-size: 1.75em;
  line-height: 1.35;
  text-wrap: balance;
}
.line {
  display: block;
}

/* 大脸占中间，上下的空白平分。屏幕高它就大一点，屏幕矮它先缩 */
.big {
  flex: 0 1 17em;
  min-height: 0;
  width: 100%;
  margin: auto 0;
  filter: drop-shadow(0 0.75em 1.1em #00000026);
}

.chips {
  display: flex;
  gap: 0.5em;
  margin: 0 0 1.1em;
}
.chips span {
  padding: 0.35em 0.8em;
  border-radius: 99em;
  background: #ffffffa8;
  border-bottom: 3px solid var(--color);
  font-size: 0.875em;
  font-weight: 600;
}
</style>
