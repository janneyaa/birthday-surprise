# 姐姐的 32 岁生日贺卡

本版采用 D 款清松手写体 9（文青），字号系数 0.80。首屏为「有一份生日祝福请查收！」，祝福为「愿你新的一岁平安健康，每天都有好心情，幸运常伴～」。日期保存在配置中，画面依确认稿省略日期。

## 复用这张贺卡

- **修改当前版本**。编辑 [site/content.js](site/content.js)，本地预览后提交到 GitHub。当前仓库没有绑定自动部署，提交代码不会改动已分享的贺卡。
- **另做一张**。在 GitHub 仓库首页选择 **Use this template → Create a new repository**，给副本取名并选择 **Private**。新仓库会带上原祝福、插画、本文和示例截图。修改后如需分享，请部署到新的站点并使用新链接。
- **更换收礼人**。同步修改 `cakeTitle`、`tag` 和 `wish`。蛋糕上的 **32** 是 [dessert.webp](site/art/dessert.webp) 插画的一部分。修改标题不会改变蜡烛数字。换年龄时还需替换蛋糕插画，检查 [positions.js](site/art/positions.js) 中的火焰、烟雾位置，以及 [page.css](site/page.css) 中的蜡烛点击范围。

![三步点击指引](docs/tap-guide.png)

轻点蝴蝶结、礼盒、蜡烛或相应的手写提示都能继续。吹灭蜡烛后，提示消失并显示[最后一屏祝福](docs/wish.png)。

### 原版记录

2026 年 12 月 18 日发布的 [原版贺卡](https://a-birthday-wish-xj8zo2ik.netlify.app/) 对应原仓库的 `v1.0.0`。原版 [Netlify 项目](https://app.netlify.com/projects/a-birthday-wish-xj8zo2ik/overview) 的正式链接无需登录。仅当你想让原二维码展示新版时才更新此项目。

## 在本机查看

在本目录打开终端，运行下面的命令。已在运行时直接打开链接即可。

```sh
python3 -m http.server 4178 --bind 127.0.0.1 --directory site
```

[打开本地贺卡](http://127.0.0.1:4178/)

浏览器刷新可从头体验。请使用本地 HTTP 链接，直接双击 HTML 可能无法载入模块。

拖开或点一下丝带，滑动或轻触包装，再点蜡烛。第一次有效拆丝带时直接启动原生音频播放器，短音效单独用 Web Audio 播放。如果播放受阻，点击右上角「点此播放」重试。右上角「音乐开 / 音乐关」表示当前声音设置，点击切换，同时控制 BGM 与音效。使用键盘时可按 Tab 聚焦交互物件，按 Enter 或空格确认。

## 直接替换内容

改动 `site/` 下文件后刷新预览。无需修改动画或状态机。

| 想改什么 | 编辑位置 | 方法 |
| --- | --- | --- |
| 祝福 | [content.js](site/content.js) | 改 `wish`。可用反引号包住多行祝福或写入换行符。长文自动换行，短屏允许滚动。 |
| 标题、提示和日期 | [content.js](site/content.js) | 标题沿用两行。三步提示修改 `hints`，读屏操作说明修改 `actions`。提示和吊牌宜维持当前字数。 |
| 手写字体 | [type.js](site/type.js) | 将 WOFF2 和许可放入 `site/fonts/`，修改 `font.file` 并将 `small` 设为空字符串。 |
| 背景音乐 | [media.js](site/media.js) | 修改 `music.file` 或替换 `site/audio/birthday.mp3`，可单独调整音量。 |
| 音效 | [media.js](site/media.js) | `effects` 中的 `ribbon`、`paper`、`open` 分别对应丝带、纸张和开盒。单项路径留空可关闭。 |
| 动效 | [timing.js](site/timing.js) | 时间以毫秒计，拖动距离以 CSS 像素计。当前解丝带约 1.15 秒，撕纸至蛋糕完全出现约 2.42 秒。 |

清松手写体 9 使用首屏小字库和完整本地字库。新祝福遇到小字库未收录的字会自动加载同款完整字库，再缺字时回落到系统字体。更换字库时删除该项旧的 `small` 属性，避免继续显示旧字。要重新优化可安装 fontTools 与 Brotli 后运行 `python3 tools/fonts.py`。仅修改祝福无需运行。

## 美术与声音记录

- 已确认的 1086×1448 原图及其余输入均留在原位置。布局按原宽等比缩放，长屏增加标题和提示周围留白，桌面限制画布宽度。附加的音乐开关、蛋糕提示和最后一段文案来自 PRD。
- V1 小猫、礼物和蛋糕的视角与比例和原图有差别。用 [art.cjs](tools/art.cjs) 取两张确认图中的无字局部，拆出树、主体、火焰、短线、星星和波浪线。吊牌原字区域取自同一盒面空白纸纹，保留心形。吊牌、标题、提示、祝福和音乐开关均为网页文字。数字蜡烛作为蛋糕插画保留。
- 松带中间态沿用原图的猫、盒盖、边线和空白纸面，补入 V1 松丝带。纸屑、烟和小星星取自 V1。原素材没有配准的开盒帧，过渡采用分层遮罩、位移和淡入淡出。可编辑的原图和素材位于 [birthday_assets](birthday_assets/)，早期需求见 [PRD.md](PRD.md)。
- [清松手写体 9](https://github.com/jasonhandwriting/JasonHandwriting) 为游清松创作的文青款，使用与 D 款试排一致的 1.00 版 JasonHandwriting9.ttf 转成本地 WOFF2，保留完整字库和页面子集。页面子集为全角「～」映射了原字体的手写波浪号，正文保留全角字符。署名及许可随 [jason9-OFL.txt](site/fonts/jason9-OFL.txt) 分发。
- [score.cjs](tools/score.cjs) 用正弦波叠加、衰减和噪声合成音频，未使用外部录音或音色采样。背景音乐取自 Hill 姐妹 1893 年《Good Morning to All》的熟悉旋律，使用本项目八音盒编配，无人声。[曲调出处](https://www.copyright.gov/history/lore/pdfs/201004%20CLore_April2010.pdf) · [公版说明](https://copyright.nova.edu/happy-birthday/)。重新合成需安装 FFmpeg，执行脚本会覆盖同名音频。

## 构建与验证

使用 Node.js 22.14 或更高版本。在仓库根目录执行以下命令。普通预览与构建无需安装 npm 包。

```sh
node tools/build.cjs
python3 -m http.server 4179 --bind 127.0.0.1 --directory dist
```

打开 [构建预览](http://127.0.0.1:4179/)。向静态托管服务发布时只上传 `dist/` 内的文件。构建会带上 [Netlify 响应头](site/_headers)，保留禁止搜索引擎收录和不发送来源网址的设置。公开链接仍可被转发。不要把原图、测试或项目根目录作为站点发布。

### 可选开发工具

如需浏览器测试，安装 Google Chrome。先启动上面的 4179 服务，再在另一个终端中从仓库根目录执行以下命令。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
PREVIEW=http://127.0.0.1:4179/ node tools/check.cjs
node tools/gestures.cjs
node tools/mobile-audio.cjs http://127.0.0.1:4179/ chrome
```

截图自动写入被 Git 忽略的 `previews/`。仅在需要重新切分插画时安装 `sharp@0.35.5` 并运行 `node tools/art.cjs`，它会重写 `site/art/` 中的素材。直接更换已切好的插画时无需执行此脚本。

已在本机无头 Chrome 模拟 320、390、430 像素宽及 1440×900 桌面。检查了触控拖动与取消、点击、键盘、连续触发、减少动效、首次解锁、静音与恢复、当前字形覆盖、长祝福、字体与音频请求失败或延迟，以及已加载后断网。断网测试不含首次离线打开。通过 Chrome 和 WebKit 模拟触摸验证了生日歌播放进度、静音、恢复及播放被拒后的重试（tools/mobile-audio.cjs）。尚未在 iOS Safari、Android Chrome 真机或微信内置浏览器中验证，也未在手机扬声器上试听。
