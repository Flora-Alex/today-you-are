<script setup>
// 一段话，只在标点后面换行。
// 中文随处都能断行，断在词中间很难读；让浏览器自动“排匀”又会把词拆开。
// 所以按标点切成几小段，每小段不许从中间断开，一行放不下才整段挪到下一行。
import { computed } from 'vue'

const props = defineProps({
  text: { type: String, required: true },
})

// “他说，不着急。” 切成 [“他说，”, “不着急。”]。后引号跟着前面的标点走
const pieces = computed(() => {
  const found = props.text.match(/[^，。！？：；]*[，。！？：；]*”?/g)
  return found.filter((piece) => piece !== '')
})
</script>

<template>
  <span>
    <span v-for="(piece, index) in pieces" :key="index" class="piece">{{ piece }}</span>
  </span>
</template>

<style scoped>
.piece {
  display: inline-block;
}
</style>
