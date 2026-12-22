# 贺卡复用指南

## 1. 复制一份贺卡

在 [GitHub 仓库首页](https://github.com/janneyaa/birthday-surprise) 点 **Use this template → Create a new repository**，给新仓库取个名字。想把私人祝福只留给自己编辑，可以选 **Private**。创建后点 **Code**，克隆或下载副本到电脑，在项目文件夹里修改。

## 2. 换成你想送的那个人

打开 [文案文件](../site/content.js)，改下面三项。保留每行原有的引号，文字里的 `\n` 表示换行。

| 想改的地方 | 对应字段 | 示例 |
| --- | --- | --- |
| 蛋糕上方的生日标题 | `cakeTitle` | `小雨，\n25岁生日快乐！` |
| 礼盒上的吊牌 | `tag` | `To\n小雨` |
| 蜡烛熄灭后的祝福 | `wish` | `愿你新的一岁，\n天天都有值得期待的小事～` |

**换年龄时要改两处。** 除了标题，蛋糕上的「32」也是插画的一部分。要做成 25 岁，就把[蛋糕插画](../site/art/dessert.webp)里的数字也换成 25。预览时看看火苗是否落在新蜡烛上，再试试点火苗能否吹灭。需要对齐时可调整[火焰和烟雾的位置](../site/art/positions.js)及[蜡烛的点击范围](../site/page.css)。

## 3. 在电脑上预览

在项目根目录（能看到 `site` 和 `tools` 的文件夹）打开终端，运行下面的命令。

```sh
python3 -m http.server 4178 --bind 127.0.0.1 --directory site
```

[打开本地预览](http://127.0.0.1:4178/)。从拆蝴蝶结走到吹蜡烛，看一遍吊牌、生日标题和最后的祝福。改完文字后刷新页面即可再试。

## 4. 发布到自己的新链接

安装 Node.js 22.14 或更高版本，在项目根目录执行 `node tools/build.cjs`，生成可发布的 `dist` 文件夹。

登录自己的 Netlify 账号，选择新建项目并手动部署，上传整个 `dist` 文件夹。等发布完成，在手机上打开新网址，确认第一次点击能响起生日歌、最后一行祝福能完整读到，就可以把这个网址发给收礼人了。以后要更新这张卡，重新构建并上传到自己刚建的同一个站点即可。

## 还可以换哪些内容

| 内容 | 改哪里 |
| --- | --- |
| 开场白和三步点击提示 | [content.js](../site/content.js) 中的 `title`、`hints` 和读屏提示 `actions` |
| 字体与字号 | 把新字体和许可放进 [fonts 文件夹](../site/fonts/)，在 [type.js](../site/type.js) 改 `file` 和 `scale`。换字体时将 `small` 留空，即可使用新字体完整字库 |
| 背景音乐与音效 | 在 [media.js](../site/media.js) 修改音乐和各音效的文件路径、音量。音效路径留空可关闭该项 |
| 拆包装的速度 | 在 [timing.js](../site/timing.js) 调整丝带松开、盒盖掀起和蛋糕出现的时间，单位为毫秒 |
| 插画 | [原始素材](../birthday_assets/)可供编辑，网页实际显示的图层在 [site/art](../site/art/) |

原版使用[清松手写体 9](https://github.com/jasonhandwriting/JasonHandwriting)，随字体分发时保留[署名和许可](../site/fonts/jason9-OFL.txt)。八音盒编曲和三个音效保存在 [audio 文件夹](../site/audio/)，需要重新合成时可使用 [score.cjs](../tools/score.cjs) 和 FFmpeg。

### 可选的交互测试

安装 Google Chrome，在项目根目录构建并启动预览服务。

```sh
node tools/build.cjs
python3 -m http.server 4179 --bind 127.0.0.1 --directory dist
```

在另一个终端的同一目录运行以下命令，可检查点击、拖动、长文滚动和音乐播放。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
PREVIEW=http://127.0.0.1:4179/ node tools/check.cjs
node tools/gestures.cjs
node tools/mobile-audio.cjs http://127.0.0.1:4179/ chrome
```
