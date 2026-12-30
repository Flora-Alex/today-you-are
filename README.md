# <img src="public/icon-192.png" width="64" align="center" alt=""> 今天你是一只猫

手机和电脑上都能玩的每日身份小游戏：每天换一个身份，往左或往右做选择，过完这一天。

**👉 [点此直接在浏览器试玩](https://flora-alex.github.io/today-you-are/)**

不用下载，不用注册。第一次打开的那天算第一天，之后每过一个零点开一天，一共七天。

等不及的话，打开 [?all 试玩全开模式](https://flora-alex.github.io/today-you-are/?all)，七天一次全开。试玩的进度另存一份，不会盖掉你正式玩的记录。

[七天当谁](#七天当谁) · [怎么玩](#怎么玩) · [存档和主屏幕](#存档和主屏幕) · [在自己电脑上跑](#在自己电脑上跑) · [怎么加一天](#怎么加一天) · [代码从哪看起](#代码从哪看起)

## 七天当谁

| 第几天 | 你是 | 这一天你在乎的四样东西 |
|---|---|---|
| 1 | 一台上了三十年班的老电梯 | 力气、零件、名声、八卦 |
| 2 | 孙悟空的房东 | 房租、房子、邻居、胆子 |
| 3 | 一只猫 | 罐头、睡眠、体面、耐心 |
| 4 | 应用题里的小明 | 体力、零钱、得数、名气 |
| 5 | 一颗被 AI 种在阳台上的番茄 | 水分、太阳、脸红、骨气 |
| 6 | 一只有点怕人的鬼 | 胆量、怨气、透明、业绩 |
| 7 | 末日之后，唯一还在上班的前台 | 微笑、考勤、规矩、盼头 |

## 怎么玩

- 每张卡片是这一天里碰上的一件事，往左、往右是两种做法。
- 手机上左右滑卡片，或者点下面的两个按钮。
- 电脑上窗口够大（宽 800、高 480 以上），会摊开成一本书：点右页的两个选择，或者拖左页的画，都行。
- 用键盘：左右方向键选，空格或回车接着往下走，封面和结局上也是。
- 两边各有得失：这样东西多了，那样东西多半就少了。
- 四样东西里，哪一样见底或者满了，这一天就提前结束。太多和太少一样不行。
- 前几天做过的事，后面几天可能会碰上。当老电梯时的一个选择，说不定会落到后来的你头上。
- 错过的日子可以补玩，玩过的也可以再来一次，结局以最后一次为准。

## 存档和主屏幕

- 没有后台，也没有账号。进度只存在你这个浏览器里，换一台手机或者换一个浏览器，就是从头开始。
- 放到主屏幕：在 iPhone 的 Safari 里点“分享”，选“添加到主屏幕”。主屏幕上的那份和 Safari 里的各存各的进度，挑一个地方玩到底。
- 想从头再来，清掉浏览器里这个网址的数据。用无痕模式玩，关掉以后进度就没了。

## 在自己电脑上跑

用 Vue 3 加 Vite 8 写的。Node 要 20.19 以上的 20.x，或者 22.12 以上（`node -v` 看一下），这是 Vite 8 的要求。

```sh
git clone https://github.com/Flora-Alex/today-you-are.git
cd today-you-are
pnpm install
pnpm run dev
```

`pnpm install` 只用装一次。`pnpm run dev` 跑起来以后，按提示打开网址。

| 命令 | 干什么 |
|---|---|
| `pnpm run dev` | 边改边看 |
| `pnpm run build` | 出成品，在 `dist/` 里，放到哪个网址下都能开 |
| `pnpm run preview` | 在本机看一眼 `dist/` 里的成品，要先 `build` |
| `pnpm run single` | 把 `dist/` 合成一个文件 `dist-single/index.html`，不连网也能开，要先 `build` |

没装 pnpm 的话，用 `npm install` 也能装，后面的命令把 `pnpm` 换成 `npm` 就行。

### 用手机看自己改的

先 `pnpm run build`，再双击 [`手机打开.command`](手机打开.command)，手机连同一个 Wi-Fi，用相机扫终端里的二维码。

- 只能在 Mac 上用：查网络地址和画二维码靠的是 macOS 自带的命令。另外要有 Python 3。
- 它给的是 `dist/` 里的成品。改了代码要重新 `build`，再重新双击一次。
- 玩的时候别关那个窗口，关掉就停了。
- 打不开的话，多半是这个 Wi-Fi 不让设备互相访问。改用手机开热点，电脑连上热点再试。

## 怎么加一天

1. 把写好的内容（比如 `owl.json`）放进 `src/days/`。格式照 [`src/days/lift.json`](src/days/lift.json)。
2. 在 [`src/days/index.js`](src/days/index.js) 里加一行 `import owl from './owl.json'`，再把 `owl` 排进 `DAYS`。排在第几个，就是第几天。

别的代码不用动。名字太长、想自己定封面上怎么分行的，在 json 里加 `title`，一项一行，比如 `"title": ["一台上了三十年班的", "老电梯"]`；别处显示的仍是 `name`。

## 代码从哪看起

从 `src/App.vue` 看起，它管现在是哪个画面、今天是第几天。

| 文件 | 管什么 |
|---|---|
| `src/App.vue` | 总管：切换画面、算今天第几天、进度一变就存 |
| `src/components/Cover.vue` | 封面 |
| `src/components/Play.vue` | 玩：拖卡片、选左右、显示结果 |
| `src/components/Ending.vue` | 结局 |
| `src/components/Days.vue` | 这几天 |
| `src/components/Face.vue` | 脸，眼珠会转 |
| `src/components/Meters.vue` | 那四样东西：手机上在顶上，电脑上是书边的四张标签 |
| `src/components/Lines.vue` | 一段话，只在标点后面换行 |
| `src/components/Book.vue` | 电脑上那本书：左右两页、翻页 |
| `src/components/BookCover.vue`、`BookPlay.vue`、`BookEnding.vue`、`BookDays.vue` | 上面四个画面在书上的摆法，规则和进度还是原来那一份 |
| `src/game.js` | 规则：发哪张卡、怎么加减、算哪种结局、前几天留下了什么 |
| `src/save.js` | 存和取 |
| `src/calendar.js` | 日期怎么算 |
| `src/days/` | 内容，一天一个 json |
| `src/style.css` | 全局样式，还有画里用到的小动画 |
| `tools/` | `single.js` 合成单个文件，`icons.js` 生成主屏幕图标 |

画面的大小不是写死的：`App.vue` 最下面算出“一格”有多大（`--e`），所有东西的尺寸都是它的倍数，屏幕大一格就大。用手机的摆法还是书的摆法，也在 `App.vue` 里定。
