<script setup>
// 一本摊开的书：宽屏上每个画面都放在它的左右两页里。
// 整个画面按 80 × 45 格来排，放在窗口正中，窗口大一格就大（一格多大在 App.vue 里算）。
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  // 书往左下挪一点，上面和右边让出地方，给趴在书后面的脸和四张标签
  aside: { type: Boolean, default: false },
  // 第几页。变了就翻一页
  page: { type: Number, default: 0 },
})

// 正在翻页是 true，翻完了是 false
const emit = defineEmits(['turning'])

// 翻一页要多久，毫秒。要和样式里的 0.62s 对上
const TURN_TIME = 620

const left = ref(null)
const right = ref(null)
const turning = ref(null) // 翻页时，正在翻的那张纸放在这里
let turnTimer = 0

// 翻页：左右两页的内容会一下子全换掉，所以趁换之前先各抄一份旧的。
// 旧的左页压在新的左页上；翻的那张纸，正面是旧的右页，背面是新的左页。
watch(
  () => props.page,
  async (now, before) => {
    // 上一页还没翻完又来一页，上一页就不管了
    clearTimeout(turnTimer)
    turning.value.replaceChildren()
    if (!before || lessMotion()) {
      emit('turning', false)
      return
    }
    emit('turning', true)
    const oldLeft = left.value.cloneNode(true)
    const front = right.value.cloneNode(true)
    await nextTick()

    const leaf = document.createElement('div')
    leaf.className = 'leaf'
    leaf.append(front, left.value.cloneNode(true))
    turning.value.replaceChildren(oldLeft, leaf)
    // 翻完就收掉。用时间算，不等动画自己报完成：窗口被挡住时动画不走，旧页会一直压着
    turnTimer = setTimeout(() => {
      turning.value?.replaceChildren()
      emit('turning', false)
    }, TURN_TIME)
  },
)

// 系统里开了“减少动态效果”，就直接换，不翻
function lessMotion() {
  return Boolean(window.matchMedia) && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
</script>

<template>
  <div class="screen">
    <div class="stage">
      <!-- 藏在书后面的 -->
      <slot name="behind"></slot>

      <div class="book" :class="{ aside: aside }">
        <div ref="left" class="page left"><slot name="left"></slot></div>
        <div ref="right" class="page right"><slot name="right"></slot></div>
        <!-- 抄出来的旧页只是给人看的，读屏软件和 Tab 键都要跳过 -->
        <div ref="turning" class="turning" aria-hidden="true" inert></div>
      </div>

      <!-- 书外面的，比如右上角的小按钮 -->
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.stage {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 80em;
  height: 45em;
  margin: -22.5em 0 0 -40em;
}

.book {
  position: absolute;
  left: 5em;
  top: 6em;
  width: 70em;
  height: 35.875em;
}
.book.aside {
  left: 2.125em;
  top: 7.375em;
}

/* 封皮，比书页大一圈 */
.book::before {
  content: '';
  position: absolute;
  inset: -0.5em -0.625em -0.75em;
  border-radius: 1.375em;
  background: #8a5c38;
  box-shadow: 0 1.1em 2.75em #00000038;
}

.page {
  position: absolute;
  top: 0;
  width: 35em;
  height: 100%;
  background: #fffaf2;
}
.page.left {
  left: 0;
  border-radius: 0.875em 0 0 0.875em;
  /* 左页在上：拖着画往右走的时候，画能盖到右页上 */
  z-index: 1;
}
.page.right {
  left: 35em;
  border-radius: 0 0.875em 0.875em 0;
}

/* 中缝的影子 */
.page::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2.875em;
  pointer-events: none;
}
.page.left::after {
  right: 0;
  background: linear-gradient(90deg, #2d232000, #2d232024);
}
.page.right::after {
  left: 0;
  background: linear-gradient(-90deg, #2d232000, #2d232024);
}

/* 翻页。里面的纸是抄出来的，不在模板里，所以用 :deep 才管得到 */
.turning {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  perspective: 162em;
}
.turning :deep(.leaf) {
  position: absolute;
  left: 35em;
  top: 0;
  width: 35em;
  height: 100%;
  transform-style: preserve-3d;
  transform-origin: 0 50%;
  /* 压在旧的左页上面 */
  z-index: 2;
  animation: turn 0.62s ease-in-out forwards;
}
.turning :deep(.leaf > .page) {
  left: 0;
  /* 立起来之前看得见正面，立起来以后看得见背面 */
  animation: front 0.62s linear forwards;
}
.turning :deep(.leaf > .page.left) {
  transform: rotateY(180deg);
  animation-name: back;
}

@keyframes turn {
  to {
    transform: rotateY(-180deg);
  }
}
@keyframes front {
  0%,
  49.9% {
    visibility: visible;
  }
  50%,
  100% {
    visibility: hidden;
  }
}
@keyframes back {
  0%,
  49.9% {
    visibility: hidden;
  }
  50%,
  100% {
    visibility: visible;
  }
}
</style>
