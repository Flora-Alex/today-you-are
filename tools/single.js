// 把 dist/ 合成一个文件：pnpm run single
// 样式、脚本、图标都塞进 dist-single/index.html，拿这一个文件就能玩，不连网也能开。
// 要先 pnpm run build。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')

if (!existsSync(join(dist, 'index.html'))) {
  console.error('没找到 dist/index.html，先运行 pnpm run build。')
  process.exit(1)
}

let html = readFileSync(join(dist, 'index.html'), 'utf8')

// 下面替换时都用函数给出新内容。直接给文字的话，文字里的 $ 会被当成特殊记号

// 样式：<link rel="stylesheet" href="./assets/xxx.css"> 换成 <style>…</style>
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (tag, href) => {
  const css = readFileSync(join(dist, href), 'utf8')
  return '<style>' + css + '</style>'
})

// 脚本：<script type="module" src="./assets/xxx.js"> 拿掉，把脚本直接写在页面最后。
// 不再标成 module：直接双击打开的页面（file://）里，有的浏览器和检查工具不认 module。
// 普通脚本有两点和 module 不一样，所以这样补上：
//   1. module 会等页面读完才跑，普通脚本读到就跑，所以要放到 </body> 前面，那时 #app 已经在了
//   2. module 里的变量不会漏到全局，所以用一个函数包起来，再加上 'use strict'
let script = ''
html = html.replace(/\s*<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (tag, src) => {
  script += readFileSync(join(dist, src), 'utf8')
  return ''
})
// 普通脚本里不能有 import、export 这些只有 module 才有的写法。让 Node 试着读一遍，读不通就停下
try {
  new Function(script)
} catch (error) {
  console.error('脚本不能直接写进页面：' + error.message)
  process.exit(1)
}

// 图标：把图片换成一长串文字（data 网址），直接写在页面里
html = html.replace(/href="([^"]+\.png)"/g, (tag, href) => {
  const png = readFileSync(join(dist, href))
  return 'href="data:image/png;base64,' + png.toString('base64') + '"'
})

// manifest 是给“从网址安装”用的，单个文件用不上，拿掉，免得去找一个不存在的文件
html = html.replace(/\s*<link rel="manifest"[^>]*>/, '')

// 查一遍：还有没有指向别的文件的地方。趁脚本还没放进来先查，脚本里的文字会干扰
const left = html.match(/(?:src|href)="(?!data:)[^"]*"/g)
if (left) {
  console.error('还有没塞进来的文件：', left.join(' '))
  process.exit(1)
}

// 最后把脚本放进来。脚本里要是出现 </script 这几个字，浏览器会以为脚本到此结束，所以加一道斜杠隔开
script = script.replace(/<\/script/g, '<\\/script')
html = html.replace('</body>', () => "<script>(function () {\n'use strict'\n" + script + '\n})()</script>\n  </body>')

mkdirSync(join(root, 'dist-single'), { recursive: true })
const out = join(root, 'dist-single', 'index.html')
writeFileSync(out, html)
console.log('dist-single/index.html', Math.round(html.length / 1024) + ' KB')
