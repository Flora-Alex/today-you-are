// 每一天是一份内容：身份、脸、四样东西、卡片和画。
// 加一天：把 json 放进这个文件夹，在下面加一行 import，再把它排进 DAYS。
// 顺序就是出场顺序，第一个是第一天。
import lift from './lift.json'
import lord from './lord.json'
import cat from './cat.json'
import ming from './ming.json'
import tomato from './tomato.json'
import ghost from './ghost.json'
import desk from './desk.json'

export const DAYS = [lift, lord, cat, ming, tomato, ghost, desk]
