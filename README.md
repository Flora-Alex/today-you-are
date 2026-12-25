# 今天你是一只猫

手机上玩的小游戏：每天换一个身份，左右滑着过完一天。Vue 3 加 Vite 写的，没有后台，进度存在手机浏览器里。

## 怎么跑

```sh
pnpm install       # 只装一次
pnpm run dev       # 边改边看，按提示打开网址
pnpm run build     # 出成品，在 dist/ 里，放到哪个网址下都能开
pnpm run single    # 把 dist/ 合成一个文件 dist-single/index.html，不连网也能开
```

用 pnpm 是因为它装得快。网络正常的电脑上用 `npm install` 也能装，后面的命令把 `pnpm` 换成 `npm` 就行。

- 在手机上玩：先 `pnpm run build`，再双击 `手机打开.command`，手机连同一个 Wi-Fi 扫码。
- 网址后面加 `?all`：所有天都开着，给试玩用。它另存一份，不会弄乱真正的进度。
- 放到主屏幕：在 iPhone 的 Safari 里点“分享”，选“添加到主屏幕”。主屏幕上的那份和 Safari 里的各存各的进度。
- 第一次打开的那天算第一天，之后每过一个零点开一天。想从头再来，清掉浏览器里这个网址的数据。

## 怎么加一天

1. 把写好的内容（比如 `owl.json`）放进 `src/days/`。格式照 `src/days/lift.json`。
2. 在 `src/days/index.js` 里加一行 `import owl from './owl.json'`，再把 `owl` 排进 `DAYS`。排在第几个，就是第几天。

代码不用动。名字太长、想自己定封面上怎么分行的，在 json 里加 `title`，一项一行，比如 `"title": ["一台上了三十年班的", "老电梯"]`；别处显示的仍是 `name`。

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
| `src/components/Meters.vue` | 顶上那四样东西 |
| `src/components/Lines.vue` | 一段话，只在标点后面换行 |
| `src/game.js` | 规则：发哪张卡、怎么加减、算哪种结局、前几天留下了什么 |
| `src/save.js` | 存和取 |
| `src/calendar.js` | 日期怎么算 |
| `src/days/` | 内容，一天一个 json |
| `src/style.css` | 全局样式，还有画里用到的小动画 |
| `tools/` | `single.js` 合成单个文件，`icons.js` 生成主屏幕图标 |

画面的大小不是写死的：`App.vue` 最下面算出“一格”有多大（`--e`），所有东西的尺寸都是它的倍数，屏幕大一格就大。
