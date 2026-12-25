import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // 相对路径：dist 放到哪个网址、哪个子文件夹下都能打开
  base: './',
  build: {
    // 照顾旧一点的 iPhone：新写法在打包时换成 2020 年前后的浏览器也认得的写法
    target: ['es2020', 'safari14'],
    // 只有一个脚本文件，用不着预加载的补丁
    modulePreload: { polyfill: false },
  },
})
