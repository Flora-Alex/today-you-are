<script setup>
// 脸：身份的那张脸，眼珠会跟着卡片转。
import { computed } from 'vue'

const props = defineProps({
  // 这一天的内容，用到里面的 face（脸的画）、eyes（眼珠）、lid（眼皮，只有猫有）
  day: { type: Object, required: true },
  // 往哪边看：负数往左，正数往右，0 看正前方
  look: { type: Number, default: 0 },
  // 眼皮盖下来多少，0 是完全睁开
  lid: { type: Number, default: 0 },
  // 只剩一个黑影，用在还没到的日子上
  shadow: { type: Boolean, default: false },
})

// 眼珠最多挪 5 格，再多就跑出眼眶了
const pupilShift = computed(() => {
  return Math.max(-5, Math.min(5, props.look / 13))
})
</script>

<template>
  <svg class="face" :class="{ shadow: shadow }" viewBox="0 0 110 118" aria-hidden="true">
    <g v-html="day.face"></g>

    <g v-if="!shadow" :fill="day.eyes.color" :transform="'translate(' + pupilShift + ' 0)'">
      <ellipse
        v-for="(spot, index) in day.eyes.at"
        :key="index"
        :cx="spot[0]"
        :cy="spot[1]"
        :rx="day.eyes.rx || 4"
        :ry="day.eyes.ry || 4"
      />
    </g>

    <g v-if="day.lid && !shadow" :fill="day.lid.color">
      <rect
        v-for="(spot, index) in day.eyes.at"
        :key="index"
        :x="spot[0] - 15"
        :y="spot[1] - 14"
        width="30"
        :height="lid"
      />
    </g>
  </svg>
</template>

<style scoped>
.face {
  display: block;
}

/* 把所有颜色压成黑的，就是剪影 */
.shadow {
  filter: brightness(0);
}
</style>
