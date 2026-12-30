<script setup>
// 宽屏的封面：左页一张大脸，右页告诉你这一天是谁。收什么、发什么都和 Cover.vue 一样。
import { computed } from 'vue'
import Book from './Book.vue'
import Face from './Face.vue'

const props = defineProps({
  day: { type: Object, required: true },
  date: { type: String, required: true },
  isToday: { type: Boolean, default: true },
  played: { type: Boolean, default: false },
  night: { type: Boolean, default: false },
})

const emit = defineEmits(['start', 'days'])

// 名字分成哪几行，没写明的就是一行
const nameLines = computed(() => props.day.title || [props.day.name])

// 一行最多 29 格宽，名字越长字越小，免得折行
const nameSize = computed(() => {
  const longest = Math.max(...nameLines.value.map((line) => line.length))
  return Math.min(5.5, 29 / longest) + 'em'
})
</script>

<template>
  <Book class="cover" :class="{ night: night }">
    <template #left>
      <div class="middle"><Face class="big" :day="day" /></div>
    </template>

    <template #right>
      <div class="middle">
        <small>{{ date }}，{{ isToday ? '今天' : '那天' }}你是</small>
        <h1 :style="{ fontSize: nameSize }">
          <span v-for="line in nameLines" :key="line" class="line">{{ line }}</span>
        </h1>

        <div class="chips">
          <span v-for="meter in day.meters" :key="meter.key" :style="{ '--color': meter.color }">
            {{ meter.name }}
          </span>
        </div>

        <button class="main-button" @click="emit('start')">
          {{ played ? '这一天再来一次' : '开始这一天' }}<kbd aria-hidden="true">空格</kbd>
        </button>
      </div>
    </template>

    <button class="corner" @click="emit('days')">这几天</button>
  </Book>
</template>

<style scoped>
.middle {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.big {
  width: 22.5em;
  height: 24.1em;
  filter: drop-shadow(0 0.75em 1.1em #00000026);
}

small {
  font-size: 1.6875em;
  opacity: 0.75;
}

h1 {
  margin: 0.1em 0 0;
  line-height: 1.3;
  text-align: center;
  white-space: nowrap;
}
.line {
  display: block;
}

.chips {
  display: flex;
  gap: 0.75em;
  margin: 2.5em 0;
}
.chips span {
  padding: 0.2em 0.8em;
  border-radius: 99em;
  background: #fff;
  border-bottom: 0.2em solid var(--color);
  font-size: 1.4375em;
  font-weight: 600;
}

.main-button {
  width: 15.2em;
  font-size: 1.6875em;
}
.main-button:focus-visible {
  outline-color: var(--ink);
}
</style>
