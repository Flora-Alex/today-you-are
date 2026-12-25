// 生成放到主屏幕用的图标：node tools/icons.js
// 猫的脸加渐变底色，出 180、192、512 三种大小的 PNG，放进 public/。
// 只用 macOS 自带的 qlmanage（把 SVG 画成图）和 sips（改大小），不用装任何东西。
// 图标已经生成好放在 public/ 里了，改了猫的脸或者底色才需要再跑一次。
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cat = JSON.parse(readFileSync(join(root, 'src/days/cat.json'), 'utf8'))

// 底色用猫那天清晨的天色，和封面一样：上面蓝，下面橙
const [low, high] = cat.cards[0][0].sky

const eyes = cat.eyes.at
  .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${cat.eyes.rx}" ry="${cat.eyes.ry}"/>`)
  .join('')

// 脸原本是 110×118 的，放大 3 倍摆在正中。四周留够空，安卓把图标裁成圆的也切不到耳朵
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${high}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#sky)"/>
<g transform="translate(91 74) scale(3)">${cat.face}<g fill="${cat.eyes.color}">${eyes}</g></g>
</svg>`

const work = mkdtempSync(join(tmpdir(), 'icons-'))
const svgFile = join(work, 'icon.svg')
writeFileSync(svgFile, svg)

// qlmanage 会在输出文件夹里生成 icon.svg.png
execFileSync('qlmanage', ['-t', '-s', '512', '-o', work, svgFile], { stdio: 'ignore' })
const big = join(work, 'icon.svg.png')

for (const size of [180, 192, 512]) {
  const out = join(root, 'public', `icon-${size}.png`)
  execFileSync('sips', ['-s', 'format', 'png', '-z', String(size), String(size), big, '--out', out], {
    stdio: 'ignore',
  })
  console.log('生成了', `public/icon-${size}.png`)
}

rmSync(work, { recursive: true })
