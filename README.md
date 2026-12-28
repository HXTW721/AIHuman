# NOVA · 伴侣小生命情绪互动原型

一个单页 Web 互动原型：白天的工作桌上放着两颗玻璃投影球，左边是软体小生命，右边是机甲伴侣；中间的显示器里是一个真正的开发者调试台（不是覆盖层，是渲染在屏幕里的 DOM）。

两个角色共享同一套情绪状态，但各有各的声音：软体角色说话软、口语化，机器人说话短、像系统日志。情绪会同时驱动它们的动作、表情、颜色，以及球座 LED 环和桌面光斑。

![NOVA 工作台](docs/01-idle.png)

---

## 快速开始

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # 生产构建
npm run preview  # 预览构建产物
```

环境要求：Node.js `20.19+` 或 `22.12+`（Vite 8）。

机器人模型随仓库提供：`public/models/RobotExpressive.glb`，无需联网。

### 可选：接入 u2-decision 决策模型

复制 `.env.example` 为 `.env.local`，填入：

```
LLM_API_KEY=你的 key
LLM_BASE_URL=https://maas-api.unisound.com/v1
LLM_MODEL=u2-decision
```

不配置也能运行：决策模型不可用时会自动回退到本地规则兜底，并在事件日志里标明 `fallback`。

---

## 场景与交互

```
┌──────────────────────────────────────────────────────────────┐
│  NOVA                                        ● EMO_HAPPY_01   │
│                                                              │
│   ┌ NOVA ┐                        ┌ UNIT-07 ┐                 │
│   │ 气泡 │                        │  气泡   │                 │
│  ╭─┴──────┴─╮    ┌──────────┐   ╭─┴───────┴─╮               │
│  │ 软体小生命 │    │ 显示器    │   │ 机甲伴侣  │               │
│  │（玻璃球）  │    │ = 调试台  │   │（玻璃球） │               │
│  ╰────┬─────╯    └────┬─────┘   ╰────┬──────╯               │
│      LED 环         支架           LED 环                    │
│  ═════════════════ 木 桌 面 ════════════════════════════       │
│        🌿   ☕      ⌨️ 键盘         📓      🎧                │
│                                                              │
│              ┌──────────────────────────────┐                │
│              │  和它说点什么…          [ ↑ ] │                │
│              └──────────────────────────────┘                │
│        [ 摸摸头 ]  [ 夸夸它 ]  [ 哄它睡觉 ]                   │
└──────────────────────────────────────────────────────────────┘
```

| 操作 | 效果 |
| --- | --- |
| 输入文字（停顿 380ms） | 角色实时预览情绪，不用回车 |
| 输入文字 + 回车 | 情绪切换 + 两个角色各说一句 |
| `摸摸头` / `夸夸它` / `哄它睡觉` | 害羞 / 开心 / 困倦 |
| 鼠标移动 | 软体角色视线跟随，机器人转向 |
| 调试台强制切换 | 11 种情绪任选，不参与自然衰减 |

调试台提供：当前状态码、`valence/arousal/energy` 三维数值、强制状态、模型判定详情（模型名、置信度、tokens、耗时）、光强滑杆、5 个场景灯光主题色、系统消息、事件日志。

---

## 情绪状态

共 11 种。每种情绪 = 一组连续参数 + 主题色 + 表情 + 两套台词，集中在 `src/data/emotions.ts` 与 `src/data/robotReplies.ts`。

| 状态码 | 名称 | 主色 | 软体表情 | 机甲动作 |
| --- | --- | --- | --- | --- |
| `EMO_IDLE_00` | 待机 | 靛蓝 | 睁眼浅笑 | Idle |
| `EMO_HAPPY_01` | 开心 | 暖金 | 弯眼笑 | Dance |
| `EMO_SHY_02` | 害羞 | 樱粉 | `>_<` | ThumbsUp |
| `EMO_SLEEPY_03` | 困倦 | 暗靛 | 闭眼 | Sitting |
| `EMO_CURIOUS_04` | 好奇 | 生物青 | 睁大眼 | Wave |
| `EMO_SAD_05` | 委屈 | 灰蓝 | 垂眼 + 泪滴 | Sad_pose + Sad 表情 |
| `EMO_ANGRY_06` | 生气 | 正红 | 斜眉窄眼 | Punch + Angry 表情 |
| `EMO_SURPRISED_07` | 惊讶 | 亮紫 | 大圆眼 + o 嘴 | Jump + Surprised 表情 |
| `EMO_THINKING_08` | 思考 | 淡青蓝 | 眼珠上移 | Standing |
| `EMO_BORED_09` | 无聊 | 灰褐 | 半垂眼 | Idle（慢速） |
| `EMO_CLINGY_10` | 撒娇 | 玫瑰粉 | 双高光大眼 | Wave |

开心 / 害羞 / 好奇 / 委屈 / 生气 / 惊讶 / 思考 / 撒娇 带自然衰减，会自己回到待机；调试台强制切换则不衰减。

![开心](docs/02-happy.png)
![生气](docs/06-angry.png)

---

## 语义判定：u2-decision 决策模型

### 唯一判定来源

每一次输入（包括打字时的实时预览）都直接交给 u2-decision，**本地规则不参与判定**，只在请求失败时自动兜底。

```
用户输入（打字停顿 380ms / 回车）
        ↓
POST /api/classify（本地代理）
        ↓
maas-api.unisound.com/v1/systemone
        ↓
choice + probabilities + confidence（8 次实测端到端约 0.64~1.14s，服务端 latency_ms 约 94~204ms）
        ↓
角色切换情绪 / 气泡
```

### u2-decision 是决策模型，不是聊天模型

是 `/v1/systemone` 的结构化 `choice` 题型，请求体必须带 `model`：

```json
{
  "model": "u2-decision",
  "state": { "text": "我好难过，今天不想说话" },
  "questions": {
    "emotion": {
      "type": "choice",
      "instructions": "判断说话者当前最可能的情绪",
      "criteria": {
        "idle": "平静、中性、没有明显情绪",
        "happy": "开心、高兴、愉悦、被夸奖",
        "...": "共 11 项"
      }
    }
  }
}
```

成功响应包含 `answers.emotion.choice`、11 个选项的概率分布、`confidence`、`usage.input_tokens`，以及 `request_id` 和服务端 `latency_ms`。`u2-decision` 不返回 `errorCode` 字段：

```json
{
  "model": "u2-decision",
  "request_id": "…",
  "latency_ms": 113.0,
  "answers": {
    "emotion": {
      "type": "choice",
      "choice": "sad",
      "probabilities": { "sad": 0.961945, "...": "其余 10 项" },
      "confidence": 0.961945
    }
  },
  "usage": { "input_tokens": 206 }
}
```

无需解析自然语言。代理会校验 `choice`，若响应带 `errorCode` 且非 0 则视为业务失败；调试台显示实际模型名、`input_tokens`、服务端判定耗时和端到端往返。

![u2-decision 判定](docs/07-jev.png)

### 失败回退

客户端 6s / 代理 12s 超时；503（无 Key）、502（上游错误、`errorCode` 明确非 0、非法输出）都会返回 `null`，此时自动使用本地规则兜底，并在日志记录「决策模型不可用 · 已回退本地规则」。

### 生产部署注意

`/api/classify` 目前写在 `vite.config.ts` 里的开发服务器中间件。`npm run build` 是纯静态产物，部署到静态托管后该接口不存在，会自动回退本地规则。**要上线需要把这个 handler 搬到真正的服务端**（Vercel/Netlify Function 或独立 Node 服务），API Key 始终只留在服务端。

---

## 技术栈

- **Vite 8 + React 19 + TypeScript**
- **Tailwind CSS 4**（UI 布局）+ 手写 CSS（工作台、玻璃球、灯光）
- **Canvas 2D**：软体小生命的全部绘制（玻璃膜、表情、光球小手、浮尘）
- **Three.js 0.187 + @react-three/fiber 9 + drei 10**：机甲伴侣
- **Zustand 5**：情绪、日志、语义模式

---

## 目录结构

```
src/
├── App.tsx                 # 页面装配、CSS 变量、开场问候
├── MoodDriver.tsx          # 情绪参数逐帧插值（常驻，不随场景卸载）
├── mood.ts                 # 全局可变情绪状态（60fps，不进 React state）
├── data/
│   ├── emotions.ts         # 11 种情绪的参数 / 主题色 / 台词
│   └── robotReplies.ts     # 机甲伴侣的独立台词池
├── store/companion.ts      # zustand：情绪、日志、气泡、光强、语义模式
├── semantics/
│   ├── types.ts            # EmotionRouter 接口
│   ├── localRouter.ts      # 本地规则引擎
│   ├── llm.ts              # u2-decision 客户端
│   └── index.ts
├── scene/
│   ├── CanvasCreature.tsx  # 软体小生命（Canvas 2D 全量绘制）
│   ├── RobotCreature.tsx   # 机甲伴侣：动画 crossFade + 表情 morph + 染色
│   └── RobotStage.tsx      # 球内的小 WebGL 舞台
└── ui/
    ├── DeskScene.tsx       # 工作台、玻璃球、道具、显示器
    ├── MonitorConsole.tsx  # 显示器里的调试台
    ├── SpeechBubble.tsx    # 单角色气泡（左右各一个）
    ├── TopBar.tsx
    └── Dock.tsx            # 输入框 + 快捷互动
```

---

## 实现要点

### 1. 情绪是参数，不是动画片段

每种情绪对应一个连续参数向量：

```ts
{ breathRate, breathAmp, bounce, squash, eyeOpen, blush, glow, rise, size, arm }
```

`MoodDriver` 每帧做指数平滑（`1 - exp(-dt * 5.2)`），呼吸频率、弹跳、眼睛开合、腮红、粒子速度一起迁移，所以切换是渐变而不是硬切。颜色同理，在 `THREE.Color` 空间插值后同步给 Canvas、WebGL 和 CSS 变量。

### 2. 软体角色为什么用 Canvas 2D

第一版用 Three.js 做程序化玻璃角色（透射材质 + 环境贴图），实际渲染发灰、头身过渡出现生硬反光带、面部贴片浮空。对比截图后整块推翻，改回 Canvas 2D：玻璃质感用多层径向渐变 + 内阴影 + 边缘光叠加，辉光用 `shadowBlur`，表情直接画，完全可控。**更重的技术不等于更好看。**

### 3. 机甲伴侣：12 段动画 + 3 个表情 morph

RobotExpressive 自带 12 段动画，情绪用真实动作表达（Dance / Punch / Jump / Sitting / Sad_pose…）。它头部的三个 morph（Angry / Surprised / Sad）也接入了情绪（之前完全没用），所以生气/惊讶/委屈时脸也会变。切动画是 0.45s crossFade。

### 4. 白天房间 + 夜晚球体

整个视觉建立在「房间是白天的，球里和屏幕里是夜晚的」这个对比上：球面同时反射窗光和角色的情绪光；情绪色不染房间，只存在于球内、球座 LED 环和桌面光斑。这也是白天场景里情绪光唯一的落脚点。

### 5. 语义路由可插拔

```ts
interface EmotionRouter {
  readonly name: string
  classify(text: string, ctx: RouteContext): RouteResult
}
```

u2-decision 是当前唯一实现；接口保留是为了以后换模型或加第二条判定链路时不必改 store 和 UI。本地规则只作为决策模型不可用时的兜底。

---

## 开发复盘

> 一页版复盘见 [RETROSPECTIVE.md](RETROSPECTIVE.md)，可直接导出 PDF 作为附件。

### ① 使用了哪些 AI 工具，实际耗时

- **Claude Code**（Anthropic 的终端 AI 编程工具）：需求拆解、视觉方案、工程实现、调试、文档。
- 本地 **UI/UX 设计规则库**：配色 / 字体 / 动效的参考检索，最终配色在此基础上手动重定调。
- 没有使用图像生成模型，所有视觉元素均由代码绘制（WebGL / Canvas / CSS）。

耗时：约 **3个小时**，其中角色与场景方案反复推翻重做约占一半，工程实现约三成，调试与文档约两成。

### ② AI 初版哪里不够好，我是怎么发现并要求改掉的

**最典型的一次：第二个角色换了三次才定下来。**

1. 初版直接用 three.js 的 **RobotExpressive**，观感像官方 demo，和整体气质不搭。
2. 换成低多边形**狐狸**（Khronos 示例）——模型好看了，但它只有 Survey / Walk / Run 三段动画，情绪根本看不出来。
3. 换成 **VRM 人形**（VRoid 示例）——本以为人脸最能表达情绪，结果示例模型是白模、T-pose 压不下来、材质过曝，比狐狸更糟。
4. 最终**回到 RobotExpressive**，但这次把材质、染色、动画映射和头部的面部 morph 一起重做。

结论：**情绪可读性首先取决于模型有没有足够多的表情和动作，其次才是外形。** 一个动作丰富的机器人，比一个不会做表情的人形更能让人看出情绪。

**另外几个被改掉的具体问题：**

1. **决策模型接错了接口**：最初按聊天模型接 `/v1/chat/completions`，请求格式和返回都不对。读了接口文档才确认它是结构化决策模型；JEV 走 `/v1/decision` 的 `choice` 题型，现在接入的 u2-decision 则走 `/v1/systemone`，返回 `choice + probabilities + confidence` 而不是自然语言。
2. **输入框文字看不清**：换了浅色主题后输入的字几乎看不见。查了计算样式才发现，全局 CSS 里有一行 `input { color: inherit }`，把 Tailwind 的深色类覆盖成了页面的浅色正文色；改成只对 `button` 继承颜色后解决。
3. **对话气泡长在显示器上**：气泡原本固定在页面顶部居中，视觉上正好压在显示器上方，看起来像电脑在说话。改成挂在角色球体容器里，定位在球顶上方、尾巴朝下指着角色。
4. **生气显成粉色**：主色 `#ff6b6b` 是珊瑚色，在奶油色背景和球面白色反光叠加下被冲淡成粉色。改成更深的 `#ff3b30`，并提高机器人的情绪染色比例。
5. **切换舞台后情绪不更新**：早期情绪插值驱动写在 3D 场景组件里，切换到 Canvas 舞台后组件卸载，参数停在原地。后来把驱动提升到 App 层的 `MoodDriver`，与场景解耦。
6. **本地规则先判导致「不困」被判成困**：最初为了响应速度，让本地规则先给反应、模型再事后纠正。但输入「我一点都不困」时，本地规则只看到「困」字，角色先变成困倦，半秒后才被模型改回待机——用户看到的是「它没听懂」。最终把本地规则从判定链路移除，只保留为决策模型不可用时的兜底。

---

## 已知限制

- u2-decision 代理目前只存在于开发服务器；生产部署需要独立的服务端接口。
- 没有配置 u2-decision Key 时会回退到本地规则，此时语义理解能力会明显下降。
- 机甲伴侣的表情只有 Angry / Surprised / Sad 三个 morph，没有口型和眨眼。
- 两个角色共享同一情绪状态，没有各自独立的人格状态机。
- 移动端只做了基础响应式，未针对小屏重新排布。
- 没有音频。

---

## 素材授权

- `public/models/RobotExpressive.glb`：模型 by [Tomás Laulhé](https://www.patreon.com/quaternius)，CC0 1.0；由 [Don McCurdy](https://donmccurdy.com/) 添加表情 morph 并转换为 glTF。来自 three.js 官方示例仓库。
- 字体：Space Grotesk、JetBrains Mono（Google Fonts，SIL Open Font License），非阻塞加载 + 系统字体兜底。

---

## 视觉预演

`design/mockup-v1.html` 是最早用来定调的 Canvas 静态视觉稿（纯 HTML，双击可打开），软体角色的正式实现是它的 React 化版本。
