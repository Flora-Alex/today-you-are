<script setup>
// 顶上那四样东西：各自现在有多少，往一边拖的时候哪几样会动。
import { isNearEnd } from '../game.js'

const props = defineProps({
  // 这一天的四样东西：[{ key, name, color }, …]
  meters: { type: Array, required: true },
  // 现在各是多少：{ power: 50, … }
  values: { type: Object, required: true },
  // 正想选的那一边会带来的变化：{ power: 16, fame: -12 }，没在选就是 null
  moving: { type: Object, default: null },
  // 夜里的卡片底色深，小点要换成白的
  night: { type: Boolean, default: false },
  // 宽屏上不排成一行，竖着排成书边的四张标签
  tabs: { type: Boolean, default: false },
})

// 小点只说“会动”和“动得多不多”，不说是加还是减，留一点悬念
function dotSize(key) {
  const amount = props.moving ? Math.abs(props.moving[key] || 0) : 0
  if (amount === 0) {
    return '0em'
  }
  return amount > 12 ? '0.56em' : '0.38em'
}
</script>

<template>
  <div class="meters" :class="{ night: night, tabs: tabs }">
    <div
      v-for="meter in meters"
      :key="meter.key"
      class="meter"
      :class="{ near: isNearEnd(values[meter.key]) }"
      :style="{ '--color': meter.color, '--dot': dotSize(meter.key) }"
    >
      <div class="bar">
        <i :style="{ height: values[meter.key] + '%' }"></i>
        <b>{{ meter.name }}</b>
      </div>
    </div>
  </div>
</template>

<style scoped>
.meters {
  display: flex;
  gap: 0.5em;
}

.meter {
  flex: 1;
  position: relative;
  padding-top: 0.625em;
}

.bar {
  height: 2.75em;
  border-radius: 0.75em;
  background: #ffffff73;
  position: relative;
  overflow: hidden;
}

/* 从下往上涨的色块 */
.bar i {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--color);
  transition: height 0.5s cubic-bezier(0.3, 1.4, 0.5, 1);
}

.bar b {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 0.8125em;
  font-weight: 600;
}

/* 快到头了，晃两下 */
.near .bar {
  animation: a-shake 0.4s 2;
}

/* 指标上方的小点 */
.meter::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  width: var(--dot);
  height: var(--dot);
  transform: translateX(-50%);
  border-radius: 50%;
  background: var(--ink);
  transition:
    width 0.15s,
    height 0.15s;
}
.night .meter::before {
  background: #fff;
}
/* 夜里底色深，半透明的白底会发灰，字不好认，所以把白底调实一点 */
.night .bar {
  background: #ffffffa6;
}

/* 书边的四张标签 */
.tabs {
  display: grid;
  gap: 0.875em;
  width: 6.5em;
}
.tabs .meter {
  padding-top: 0;
}
.tabs .bar {
  height: 7.25em;
  border-radius: 0 1.25em 1.25em 0;
  background: #fffaf2;
  box-shadow: 0 0.4em 0.9em #0000001f;
}
.tabs .bar b {
  font-size: 1.5625em;
}
.tabs .meter::before {
  top: 0.75em;
  z-index: 1;
  font-size: 2em;
  transform: translate(-50%, -50%);
}
</style>
