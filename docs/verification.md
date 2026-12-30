# 3.1 版复核记录

## 浏览器和触控

在 macOS 上使用桌面 Chrome、Chrome 的 Pixel 7 触控模拟和 WebKit 的 iPhone 13 视口。另用 320 × 568 视口检查小屏排版，关闭 VideoEncoder 来验证成片下载入口。模拟测试可以检查布局、交互和浏览器编码流程，无法覆盖实体手机的内存、温控、系统分享菜单和相册权限。

- 检查 17 个地点、播放暂停、拖动与缩放、指南针回正、退出步行后返回原站点、导出中止和重新生成。Chrome 触控模拟使用单指滑动及双指缩放。WebKit 下连续走完四段步行，按顺序经过校门、树荫小径、教学连廊和楼间庭院。
- 竖屏和横屏均能打开导出面板。移动布局使用 720p，桌面使用 1080p。在具备 H.264 编码能力的浏览器中，生成后触发下载并检查本地 MP4。另测 720p 关闭配乐和字幕。
- 在弘毅广场查看雕像正面及两侧、衣摆和手持物，调整预设机位，避开旗杆、国旗与头部重叠。点「近看雕像」或通过 [广场直达链接](https://jovenqvq.github.io/High-School/#plaza)进场。
- 四段学生视角的碰撞检查覆盖 900 帧。西侧直道和西南弯道检查 120 帧，共 9,315 个采样点，没有检测到跑道被道路覆盖。

- 复核[池边校训](https://jovenqvq.github.io/High-School/#pond)、[弘毅石](https://jovenqvq.github.io/High-School/#stone)、[升旗台](https://jovenqvq.github.io/High-School/#flag)三个机位。窄屏下将工具栏移至水面下方，让两侧题字完整可见。

## 成片

发布的 1080p 和 720p 影片均以 30 fps 编码，共 3,600 帧、120 秒。配乐为 48 kHz 双声道 AAC。检查完整解码、帧数、音画时长及相邻帧亮度变化，复查第 20 秒步行镜头之间的字幕底色渐变，以及第 27 秒到 34.8 秒的池塘、雕像与弘毅石镜头。

## 复测命令

在项目根目录运行。WebKit 测试需要先用 Playwright 安装对应浏览器。第二个参数可用 `local` 打开本地页面，也可填入线上网址。

```sh
npm ci
npm run build
npm test
node node_modules/playwright-core/cli.js install webkit
npm run test:devices -- desktop local 1080
npm run test:devices -- android local 720
npm run test:devices -- iphone local 720
npm run test:devices -- iphone local walk
npm run test:devices -- small local fallback
```

截图和下载文件保存在 `output/` 下对应的设备目录中。可设置 `OUTPUT` 更改输出目录。

---

# 第三版复核记录

两份成片都已通过完整解码。视频为 H.264、30 帧每秒，每份 3,600 帧，时长 120 秒。声音为 48 kHz 双声道 AAC，时长与画面一致。

- 移动机位逐帧测试四段步行，共 900 帧。相机与学生模型中心的最小水平距离分别约为 1.30 米、5.52 米、1.09 米和 0.90 米。调整跟随间距，并让字幕在同学迎面走近前淡出。
- 西侧直道和西南弯道在 1920 × 1080 下另做 120 帧巡检。9,315 个跑道采样点全部保持红色，未复现此前道路与跑道重叠产生的闪烁。
- 逐帧检查显示时间戳与亮度变化，未发现缺帧、相邻重复帧或镜头内的异常单帧突变。人工复看各段关键画面并听检配乐、脚步声、鸟声和首尾衔接。
- 在 Chrome 测试六栋楼名、拖动转头、缩放、退出步行、全屏、暂停和重播、导出及取消。手机尺寸下连续播放四段学生视角，依次到达校门、树荫小径、教学连廊和楼间庭院。

检查结果针对本次导出文件及测试设备。模型细节与真实校园的对应关系见[建模资料](references.md)。
