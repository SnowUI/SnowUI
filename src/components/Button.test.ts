/**
 * Button.test.ts
 * v1.16.0
 * 变更记录 (2026-09-27): 内容默认整体跟随背景缩放，新增独立开关与动态切换对照。
 * 变更记录 (2026-09-04): 按标准高度补偿 md / lg 的背景 hover 与点击行程，补充三尺寸四变体对照。
 * 变更记录 (2026-08-27): 恢复背景层比例放大：普通背景 1 -> 1.06，Borderless 0.84 -> 1.06；内容与布局不变。
 * 变更记录 (2026-08-19): hover 颜色与背景外扩统一为 150ms ease-in-out，同步进入与退出。
 * 变更记录 (2026-08-19): hover 颜色层改为 300ms ease-in-out 渐现 / 渐隐，慢于 200ms 背景外扩。
 * 变更记录 (2026-08-19): hover 从按尺寸比例 scale 改为固定像素背景扩张；sm/md/lg 的背景总宽、总高统一增加 2px。
 * 变更记录 (2026-08-19): lg hover 背景层终点改为 1.015；hover 背景颜色立即切换，不执行 opacity 渐现或渐隐。
 * 变更记录 (2026-08-19): hover 背景层终点比例按最终尺寸改为 sm 1.05、md 1.03、lg 1.01。
 * 变更记录 (2026-08-19): Button hover 背景层终点比例由 1.06 调整为 1.05。
 * 变更记录 (2026-08-19): hover 基础背景与颜色叠层分离，放大只动画 transform，颜色反馈只动画叠层 opacity，避免 scale 期间逐帧重绘 color-mix 背景。
 * 变更记录 (2026-08-19): A1 覆盖独立动作只放大背景层到 1.06、内容保持原尺寸及 scaleOnHover 独立关闭；Borderless 保留原色并扩张，bare 不增加背景或缩放内容。
 * 变更记录 (2026-08-16): A1/A2 明确验证 filled 的 Static White 前景色不受宿主基线加载顺序影响。
 * 变更记录 (2026-08-11): icon-only 改为显式 iconOnly=true；未声明等同于 false。
 * 变更记录 (2026-08-09): bare 默认 100% 不透明，新增 emphasis="muted" 示例覆盖 40% → hover 100%。
 * 变更记录 (2026-07-05): 新增 backgroundBlur 开启状态示例。
 * 变更记录 (2026-05-18): 新增 B6 复制按钮示例，覆盖 P0.2 瞬时反馈模式：副作用挂 onclick，状态切换与内容回弹由 Frame 接管。
 * 变更记录 (2026-03-15): 修复 B3 图标按钮示例运行时错误，示例下拉图标改为 test 沙箱已注入的 `ArrowLineDown`。
 * 变更记录 (2026-02-04): H1 示例使用 Icon 组件，避免未导入的 Command 组件导致运行时错误。
 * 变更记录 (2026-02-26): 修复 B1/B2/D1/F1/G1/G2/G3/H1 示例为当前 Button/Frame 能力；重写 H2 为直观对比并补充说明。
 * 变更记录 (2026-02-26): D1 右侧改为 C6 同款状态链流转；G1 增加 count 加减与 FlowText 数字滚动动效。
 * 变更记录 (2026-02-26): D1 改为“仅 Button”点击状态流：Ready -> Loading -> Completed -> Disabled，并去除额外点击动效。
 * 变更记录 (2026-02-26): D1 改为纯 Frame 状态链能力（Button 透传 currentState），移除手动 DOM 状态推进。
 * 变更记录 (2026-02-26): 修复 D1 按钮不可点击（移除 whileLoad/whileActive，避免触发 skeleton 的 pointer-events:none）。
 * 变更记录 (2026-02-26): D1 改为 Frame 通用 stateVars 写法（去除 stateText 特化能力）。
 * 变更记录 (2026-02-26): D1 升级为 Frame 默认动效示例：Idle(无图标) -> Load(Spinner+文案) -> Active(Check+文案)，Active 再次点击回 Idle。
 * 变更记录 (2026-02-26): D1 简化为纯 Button 状态链示例（移除内嵌 Frame 与显式 whileAppear/whileDisappear）。
 * 变更记录 (2026-03-02): 修复 examples 数组末尾缺少逗号导致的语法错误（esbuild: Expected "]" but found "{")。
 */
export const examples = [
  {
    name: "BTN-Submit：固定尺寸 Spinner 提交",
    code: `BTN-Submit
<div class="flex flex-wrap gap-16">
    <Button variant="filled" skeleton={false}>Continue</Button>
    <Button variant="filled" loading skeleton={false}>Continue</Button>
</div>`,
    expected: { layout: "图标与文字从首屏起复用Frame singleLine，窄宽不拆行；嵌套说明段落保留自身排版。", render: "提交状态内置 Spinner，保留标签占位与按钮尺寸、颜色；loading 自动禁用，普通状态可点击。" },
    logic: ["Loading"],
  },

    {
        name: "BTN-Gap: 单行图文最小间距",
        code: `BTN-Gap
<Frame column gap={2} style="width: 200px;">
    <Button gap={0}><Icon as="leading" icon={Check} /><Text lines={1}>保存并继续 Save and continue</Text></Button>
    <Button gap={1}><Text lines={1}>更多操作 More actions</Text><Icon as="trailing" icon={ArrowLineDown} /></Button>
</Frame>`,
        expected: { layout: "单行内容的有效间距至少4px；保留附件与Text全文提示，不额外包Frame。" },
    },

    {
        name: "BTN-Hug：默认内容宽度",
        code: `BTN-Hug
<div style="display: flex; flex-direction: column; width: 320px; gap: var(--gap-4);">
    <Button>Hug by default</Button>
    <Button style="width: 100%;">Explicit full width</Button>
</div>`,
        expected: { layout: "纵向 Flex 默认 stretch 下按钮仍为 Hug；显式 width: 100% 保留全宽。" },
        logic: ["Hug", "ExplicitWidth"],
    },
    {
        name: "BTN-Content：内容整体缩放开关",
        code: `BTN-Content
<Frame column class="gap-16">
    <Frame row class="gap-16">
        <Button scaleOnHover contentScaleOnHover><FourLeafClover />保存修改</Button>
        <Button variant="filled" scaleOnHover contentScaleOnHover><FourLeafClover />保存修改</Button>
        <Button scaleOnHover contentScaleOnHover={false}><FourLeafClover />仅背景放大</Button>
        <Button scaleOnHover={false} contentScaleOnHover><FourLeafClover />均不放大</Button>
        <Button bare scaleOnHover contentScaleOnHover><FourLeafClover />无外壳</Button>
    </Frame>
</Frame>`,
        expected: {
            interaction: "文字、Icon 与间距整体围绕按钮中心缩放，复用背景比例、时长、曲线及点击反馈；放大结束时文字不应再次下移或跳位；反复移入 / 移出 Filled 和 Gray 时背景边缘保持连续，文字不逐帧重绘闪动；内容可单独关闭，背景关闭时不能单独开启内容。",
            layout: "hover 前后按钮和父容器布局尺寸不变，切换开关不重建 children。",
            accessibility: "减少动效时立即到达 hover 最终比例，移出立即恢复原尺寸，不播放点击缩放。",
        },
        logic: ["ContentScaleOnHover", "HoverScale", "ReducedMotion"],
    },
    {
        name: "BTN-Width：长按钮 hover 横向扩张上限",
        code: `BTN-Width
<Frame column class="gap-16" style="width: 100%; max-width: 600px;">
    <Button size="lg" variant="filled" scaleOnHover style="width: max-content;">Log in</Button>
    <Button size="lg" variant="filled" scaleOnHover style="width: 100%;">Log in</Button>
    <Button size="lg" variant="borderless" scaleOnHover style="width: 100%;">Continue with email</Button>
</Frame>`,
        expected: {
            render: "普通 hug 按钮与满宽按钮对比。",
            interaction: "hover 横向总外扩不超过 0.25rem，纵向保持原效果；点击缩回一半后恢复，Borderless 展开同步补偿。",
            responsive: "容器变窄与根字号变化后仍按实际宽度限制横向外扩。",
        },
        logic: ["BTN-Width"],
    },
    {
        name: "BTN-Click: hover 配套点击缩回与恢复",
        code: `BTN-Click
<Frame row class="gap-16">
    <Button scaleOnHover>Gray</Button>
    <Button variant="filled" scaleOnHover>Filled</Button>
    <Button variant="outline" scaleOnHover>Outline</Button>
    <Button variant="borderless" scaleOnHover>Borderless</Button>
    <Button>默认关闭 hover 与点击缩放</Button>
    <Button toggle scaleOnHover>Toggle</Button>
</Frame>`,
        expected: {
            render: "内置 hover 放大与点击缩回 / 恢复共用 scaleOnHover 开关；文字、图标整体跟随缩放，布局不变。",
            interaction: "点击从背景当前尺寸缩回纵向 1.03 倍，再恢复纵向 1.06 倍 hover 大小；横向按外扩上限同比补偿，两段各用 hover 一半时长；重复点击重新接管，键盘与 Toggle 正常生效；减少动效不播放点击缩放。",
        },
        logic: ["HoverScale", "ClickMotion", "ScaleOnHover", "Keyboard", "ReducedMotion"],
    },

    {
        name: "A1: 基础样式 (Styles)",
        code: `A1
<Button>Default</Button>
<Button variant="gray">Gray</Button>
<Button variant="filled">Filled</Button>
<Button variant="outline">Outline</Button>
<Button variant="borderless">Borderless</Button>
<Button bare>Bare</Button>
<Button scaleOnHover>Scale on hover</Button>
<Button bare iconOnly aria-label="减少"><Minus /></Button>`,

        expected: {
            render: "全部 variant 与 bare 保持各自原有背景、边框和前景色。",
            layout: "hover 缩放只影响绘制，Button 与自适应父容器的布局尺寸不变。",
            interaction: "默认不开启 hover 放大，仅保留颜色反馈；显式 scaleOnHover={true} 时背景与内容整体放大，contentScaleOnHover=false 可只关闭内容缩放；disabled 与复合控件项不放大；开启 scaleOnHover 时 Borderless 从隐藏的 0.84 背景显示并放大到 1.06，最终颜色保持 Light 4% / Dark 10%；bare 不出现背景或内置放大。",
            performance: "基础背景层与 hover 颜色叠层只动画 transform / opacity，不逐帧重算 color-mix 背景，也不触发布局重排。",
            responsive: "背景按比例缩放，Button 根尺寸与父容器布局保持不变。",
            accessibility: "prefers-reduced-motion: reduce 下直接提交 scale(1.06) 和最终颜色，不执行 transform 或 opacity 过渡。",
        },

        logic: ["Style", "Motion", "Layout", "Accessibility"],
    },
    {
        name: "A2: 尺寸 (Sizes)",
        code: `A2
<div class="flex-col gap-8">
    <div class="flex-row gap-8 items-center">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
    </div>
    <div class="flex-row gap-8 items-center">
        <Button variant="filled" size="sm">Small</Button>
        <Button variant="filled" size="md">Medium</Button>
        <Button variant="filled" size="lg">Large</Button>
    </div>
</div>`,
        expected: {
            render: "三种尺寸的 filled Button 均保持 Primary 背景与 Static White 文字，文字清晰可见。",
            layout: "尺寸与原有 padding、圆角和内容布局不变。",
            interaction: "sm/md/lg 的 hover 背景终点分别为 1.06/1.04/1.03；标准高度下上下外扩量一致，内容同步缩放，不改变前景色或布局。",
            performance: "宿主基线与组件样式的先后加载不影响 filled 前景色。",
            responsive: "sm、md、lg 使用同一变体颜色契约。",
        },
        logic: ["Size", "FilledColor", "CascadeOrder"],
    },
    {
        name: "A2B: 尺寸补偿 hover 对照",
        code: `A2B
<Frame column class="gap-16">
    <Frame row class="gap-16 items-center">
        <Text>sm · 默认</Text>
        <Button>Button</Button>
        <Button variant="filled">Button</Button>
        <Button variant="outline">Button</Button>
        <Button variant="borderless">Button</Button>
    </Frame>
    <Frame row class="gap-16 items-center">
        <Text>md</Text>
        <Button size="md">Button</Button>
        <Button size="md" variant="filled">Button</Button>
        <Button size="md" variant="outline">Button</Button>
        <Button size="md" variant="borderless">Button</Button>
    </Frame>
    <Frame row class="gap-16 items-center">
        <Text>lg</Text>
        <Button size="lg">Button</Button>
        <Button size="lg" variant="filled">Button</Button>
        <Button size="lg" variant="outline">Button</Button>
        <Button size="lg" variant="borderless">Button</Button>
    </Frame>
</Frame>`,
        expected: {
            render: "四种变体及三种尺寸保持各自颜色、圆角与内容；默认 / sm 的原效果不变。",
            interaction: "hover 终点按 24/36/48 标准高度反比补偿为 1.06/1.04/1.03，Borderless 起点为 0.84/约 0.893333/0.92；点击缩回各尺寸放大量的一半。",
            layout: "背景与内容整体缩放，不改变命中区或父容器布局；横向扩张保持上限。",
            accessibility: "减少动效直接提交各尺寸 hover 终点和最终颜色，不播放点击缩放。",
            performance: "按 resolvedSize 与实际宽度计算比例，复用尺寸监听；内容由稳定视觉层承载，不逐帧测量。",
        },
        logic: ["Size", "HoverScale", "ClickMotion", "ReducedMotion"],
    },
    {
        name: "A3: 禁用状态 (Disabled)",
        code: `A3
<div class="flex-row gap-8">
    <Button disabled>Gray</Button>
    <Button variant="filled" disabled>Filled</Button>
    <Button variant="outline" disabled>Outline</Button>
    <Button variant="borderless" disabled>Borderless</Button>
</div>`,

        expected: { interaction: "禁用按钮及其文字和图标区域均为普通鼠标指针，不出现手型。" },
        logic: ["State"],
    },
    {
        name: "A4: 无外壳按钮 (Bare)",
        code: `A4
<div class="flex-row gap-12 items-center">
    <Button bare>All</Button>
    <Button bare iconOnly aria-label="四叶草"><FourLeafClover size={24} /></Button>
    <Button bare emphasis="muted">Muted</Button>
    <Button bare disabled>Disabled</Button>
</div>`,

        expected: {
            render: "无外壳按钮可包含文字或 Icon，无 padding、圆角、背景和边框；默认保持 100% 不透明，muted 为 40%。",
            layout: "按钮尺寸由内部内容自然撑开。",
            interaction: "默认按钮 hover 时透明度不变；muted hover 时由 40% 提升到 100%，禁用按钮不响应 hover。",
            performance: "仅通过 Button class 与 CSS 变量切换视觉。",
            responsive: "字号与行高继续跟随 Button size。",
        },
        logic: ["Style", "State", "Bare"],
    },
    {
        name: "A5: 背景模糊 (Background Blur)",
        code: `A5
<div class="bg-gradient-indigo p-40 rounded-12">
    <Button size="md" variant="gray" backgroundBlur>
        Background Blur
    </Button>
</div>`,
        expected: {
            render: "gray Button 保持半透明背景，并模糊按钮背后的渐变内容。",
            layout: "Button 使用 md 尺寸，外层仅提供便于观察模糊效果的背景。",
            interaction: "hover 与点击行为保持普通 gray Button 语义。",
            performance: "仅在显式 backgroundBlur 或有效 provideButtonBackgroundBlur() 上下文下启用 backdrop-filter。",
            responsive: "按钮尺寸与模糊强度不随示例容器变化。",
        },
        logic: ["Style", "BackgroundBlur"],
    },
    {
        name: "B1: 内容组合 (Composition)",
        code: `B1
<Button>
    <Icon><FourLeafClover /></Icon>
    Search
</Button>
<Button variant="filled">
    <Icon><FourLeafClover /></Icon>
    Search
</Button>

<Button size="sm">
    <Icon><FourLeafClover /></Icon>
    Small
</Button>
<Button size="lg">
    <Icon><FourLeafClover /></Icon>
    Large
</Button>`,

        logic: ["Composition"],
    },
    {
        name: "B2: 纯图标按钮 (Icon Only)",
        code: `B2
<Button aria-label="未声明 iconOnly">
    <FourLeafClover />
</Button>
<Button iconOnly size="sm" aria-label="四叶草">
    <FourLeafClover />
</Button>
<Button iconOnly size="md" aria-label="四叶草">
    <FourLeafClover />
</Button>
<Button iconOnly size="lg" aria-label="四叶草">
    <FourLeafClover />
</Button>`,

        expected: {
            render: "未声明 iconOnly 的 Button 使用普通内容布局；后三个显式 iconOnly Button 使用对应尺寸的对称 padding。",
            layout: "iconOnly=false 不根据单个 SVG 自动改变布局；iconOnly=true 的 sm/md/lg 使用 4/8/12px 四边 padding。",
            interaction: "所有按钮保持普通 Button 交互；纯图标按钮通过 aria-label 提供可访问名称。",
        },
        logic: ["Composition"],
    },
    {
        name: "B3: Bare 单 Icon 与混合内容",
        code: `B3
<div class="flex-col gap-12">
    <div class="flex-row gap-8 items-center">
        <Button bare iconOnly aria-label="减少">
            <Minus size={12} />
        </Button>
        <Button bare iconOnly aria-label="筛选">
            <FourLeafClover size={16} />
        </Button>
        <Button bare iconOnly size="lg" variant="filled" aria-label="展开">
            <ArrowLineDown />
        </Button>
        <Button bare iconOnly aria-label="增加">
            <Plus size={24} />
        </Button>
    </div>
    <div class="flex-row gap-8 items-center p-8 rounded-12 bg-surface-1">
        <Input placeholder="搜索内容" />
        <Button bare iconOnly size="md" variant="outline" aria-label="展开筛选">
            <ArrowLineDown />
        </Button>
        <Button bare iconOnly aria-label="清空输入">
            <Minus size={16} />
        </Button>
    </div>
    <div class="flex-row gap-8 items-center">
        <Button bare variant="filled">
            仅文本内容
        </Button>
        <Button bare size="lg" variant="outline">
            <FourLeafClover />
            带文字图标
        </Button>
    </div>
    <div class="text-12 text-black-40">
        说明：bare 忽略 filled/outline 等 variant 的视觉结果。显式 iconOnly 的单视觉内容继承当前 size 档位的 12/16/20px 尺寸上下文，并获得至少 16×16px 的透明点击热区；未声明 iconOnly 等同于 false。精确尺寸直接声明在子 Icon 上，Icon + 文字继续保留普通 Button 的内容 gap。
    </div>
</div>`,

        logic: ["Composition", "State"],
    },
    {
        name: "B4: Toggle 切换 (toggle prop 语法糖 / 等价完整声明)",
        code: `B4
<div class="flex-col gap-16">
    <div class="flex-row gap-8 items-center">
        <Button toggle>
            <Icon><Bell /></Icon>
            通知
        </Button>
        <Button variant="outline" toggle>
            <Icon><Star /></Icon>
            收藏
        </Button>
        <Button
            whileClick={false}
            Click={{ Idle: "Active", Active: "Idle" }}
        >
            <Icon><Heart /></Icon>
            等价完整写法
        </Button>
    </div>
    <div class="text-12 text-black-40">
        说明:Toggle 由 Frame 状态机驱动。&lt;Button toggle&gt; 是语法糖,内部自动注入 Click={"{ Idle: 'Active', Active: 'Idle' }"} 与 whileClick=false;Active 状态由 Frame 自动暴露的 data-state=&quot;Active&quot; 触发 Brand 配色(与 Tag variant=&quot;active&quot; 一致);aria-pressed 由 Frame 自动输出。消费方需要复杂状态机时绕过 toggle 直接写 Click 字典即可。
    </div>
</div>`,

        logic: ["Toggle", "State"],
    },
    {
        name: "B5: 瞬时反馈 (Click + Active=[Idle,auto])",
        code: `B5
<div class="flex-col gap-16">
    <div class="flex-row gap-8 items-center">
        <Button
            variant="outline"
            whileClick={false}
            Click="Active"
            Active={["Idle", "auto"]}
            whileActive={{ duration: 2000 }}
        >
            <Icon><Paperclip /></Icon>
            复制内容
        </Button>
        <Button
            variant="filled"
            whileClick={false}
            Click="Active"
            Active={["Idle", "auto"]}
            whileActive={{ duration: 1500 }}
            stateClass={{ Idle: "", Active: "opacity-40" }}
        >
            <Icon><PaperPlaneRight /></Icon>
            发送
        </Button>
    </div>
    <div class="text-12 text-black-40">
        说明:Click="Active" 进入 Active;Active={"[\\"Idle\\", \\"auto\\"]"} 自动回弹到 Idle;whileActive.duration 只用作 Active 停留时长。复制按钮 variant=&quot;outline&quot;,在 Active 期间由 Frame 自动暴露的 data-state=&quot;Active&quot; 触发 Brand 配色,无需手写 stateClass;发送按钮 variant=&quot;filled&quot; 被默认 Brand 规则排除,通过 stateClass={"{ Active: 'opacity-40' }"} 自定义反馈(说明消费方仍可通过 stateClass / stateStyle 完全自定义 Active 视觉)。
    </div>
</div>`,

        logic: ["Feedback", "Motion", "State"],
    },
    {
        name: "B6: 复制按钮反馈 (Copy Feedback)",
        code: `B6
<div class="flex-col gap-16">
    <div class="flex-row gap-8 items-center">
        <Button
            variant="outline"
            aria-label="复制 SnowUI Button 示例文本"
            whileClick={false}
            Click="Active"
            Active={["Idle", "auto"]}
            whileActive={{ duration: 2000 }}
            stateClass={{ Idle: "", Active: "snowui-button-active" }}
            onclick={() => void navigator.clipboard?.writeText("SnowUI Button")?.catch(() => {})}
        >
            <Icon stateIcon={{ Idle: Paperclip, Active: Check }} />
            <Text stateText={{ Idle: "复制 SnowUI Button", Active: "已复制" }} />
        </Button>
        <Button
            variant="filled"
            aria-label="复制安装命令"
            whileClick={false}
            Click="Active"
            Active={["Idle", "auto"]}
            whileActive={{ duration: 2000 }}
            stateClass={{ Idle: "", Active: "opacity-40" }}
            onclick={() => void navigator.clipboard?.writeText("pnpm add @snowui-design-system/components")?.catch(() => {})}
        >
            <Icon stateIcon={{ Idle: Paperclip, Active: Check }} />
            <Text stateText={{ Idle: "复制安装命令", Active: "已复制" }} />
        </Button>
    </div>
    <div class="text-12 text-black-40">
        说明:复制副作用只放在 onclick;Click="Active" 触发反馈态,Active={"{[\\"Idle\\", \\"auto\\"]}"} 在 2 秒后自动回弹;Icon 和 Text 通过父 Frame Context 读取 currentState 并声明式切换展示。
    </div>
</div>`,

        logic: ["Feedback", "Copy", "State"],
    },
    {
        name: "C1: 角色化组合 - 提示 (Role-based Composition: Tooltip)",
        code: `C1
<div class="flex-row gap-8">
    <Button>
        <span>保存更改</span>
        <Tooltip as="tooltip">保存更改</Tooltip>
    </Button>
    <Button variant="filled">
        <span>组合模式</span>
        <Tooltip as="tooltip" position="bottom">点击上传</Tooltip>
    </Button>
</div>`,

        logic: ["Tooltip"],
    },
    {
        name: "C1B: tooltip 属性开关与 parts.Tooltip",
        code: `C1B
<div class="flex-row gap-8 items-center">
    <Button iconOnly aria-label="默认关闭提示">
        <Heart />
    </Button>
    <Button iconOnly aria-label="收藏项目" tooltip>
        <Star />
    </Button>
    <Button iconOnly aria-label="底部提示" tooltip parts={{ Tooltip: { position: "bottom" } }}>
        <Bell />
    </Button>
    <Button tooltip="自定义提示文案">悬停提示</Button>
</div>`,
        expected: {
            interaction: "默认不渲染 Tooltip；tooltip=true 复用 aria-label；支持 parts.Tooltip 配置定位及自定义文案；仅启用 tooltip 的按钮按需懒加载内置 Tooltip。",
            performance: "未开启 tooltip 的按钮保持零 Tooltip 运行时与包体负担。",
        },
        logic: ["Tooltip", "TooltipProp", "Parts"],
    },
    {
        name: "D1: 状态流 (State Flow)",
        code: `D1
<Button
    whileClick={false}
    Click={{ Idle: "Pending", Active: "Idle" }}
    Pending={["Active", "auto"]}
>
    <Icon stateIcon={{ Idle: null, Pending: Spinner, Active: Check }} />
    <Text stateText={{ Idle: "Ready", Pending: "Loading...", Active: "Completed" }} />
</Button>`,

        logic: ["State"],
    },
    {
        name: "E1: 响应式配置 (Responsive)",
        code: `E1
<Button 
    enableResponsive
    responsive={{ 
        sm: { size: "sm", variant: "outline" }, 
        lg: { size: "lg", variant: "filled" } 
    }}
>
    Responsive Button
</Button>`,

        logic: ["Responsive"],
    },
    {
        name: "F1: 多态链接 (Polymorphic Link)",
        code: `F1
<div class="flex-col gap-8">
    <div class="flex-row gap-8 items-center">
        <Button href="https://google.com" target="_blank" rel="noreferrer">
            外链（a）
        </Button>
        <Button href="#">站内链接（a）</Button>
        <Button>普通动作（button）</Button>
    </div>
    <div class="text-12 text-black-40">
        说明：传入 href 时渲染 a 标签；不传 href 时渲染 button 标签。
    </div>
</div>`,

        logic: ["Polymorphism"],
    },
    {
        name: "F3: 长文本按钮（无内置截断）",
        code: `F3
<div class="flex-col gap-16" style="width: 200px;">
    <Button variant="outline">
        这也是一个很长的按钮文本，若需要截断请在内容侧使用 Text 组件的 lines 能力。
    </Button>
</div>`,

        logic: ["Layout"],
    },
    {
        name: "G1: 计数器示例 (Counter Example)",
        code: `G1
<Frame
    class="flex-col gap-8"
    Click="Active"
    Active={["Disabled", "auto"]}
    Disabled={["Idle", "auto"]}
>
    {#snippet children({ currentState })}
        <div class="flex-row gap-16 items-center bg-background-1 p-16 rounded-12 border-black-10 w-hug">
            <Button iconOnly variant="gray" size="lg" aria-label="减少">
                <Minus />
            </Button>
            <div class="text-24 font-semibold min-w-48" style="text-align: center;">
                <FlowText
                    value={currentState === "Active" ? 6 : currentState === "Disabled" ? 4 : 5}
                    duration={500}
                />
            </div>
            <Button iconOnly variant="gray" size="lg" aria-label="增加">
                <Plus />
            </Button>
        </div>
        <div class="text-12 text-black-40">
            说明：点击计数器区域后数字按 5 -> 6 -> 4 -> 5 流转，FlowText 负责滚动过渡动效。
        </div>
    {/snippet}
</Frame>`,

        logic: ["Motion", "Composition"],
    },
    {
        name: "G2: 神奇移动 (Magic Move / layoutId)",
        code: `G2
<div class="flex-col gap-8">
    <div class="flex-row gap-16 p-16 bg-background-1 rounded-16 border-black-10 w-hug">
        <Button variant="filled" class="relative">
            选中项
            <Frame
                layoutId="active-pill"
                class="absolute top-0 right-0 bottom-0 left-0 bg-primary -z-10"
                style="border-radius: inherit;"
            />
        </Button>
        <Button variant="gray">未选中</Button>
        <Button variant="gray">未选中</Button>
    </div>
    <div class="text-12 text-black-40">
        说明：共享元素转场请挂在 Frame 上（layoutId），不要写在原生 div 上。
    </div>
</div>`,

        logic: ["Motion", "SharedLayout"],
    },
    {
        name: "G3: 布局过渡 (Layout Transition)",
        code: `G3
<div class="p-16 bg-background-1 rounded-16 border-black-10 w-hug flex-col gap-16">
    <Button
        variant="filled"
        Click="Active"
        Active={["Idle", "auto"]}
        whileActive={{ width: "+40px", duration: 600 }}
    >
        点击后宽度过渡
    </Button>
    <div class="text-12 text-black-40">
        说明：用状态链 + whileActive 驱动尺寸变化；layout 不是 Button 的有效能力。
    </div>
</div>`,

        logic: ["Motion", "Layout"],
    },
    {
        name: "H1: 复杂动效",
        code: `H1
<div class="flex-col gap-8">
<Button
  variant="gray"
  size="md"
  Click="Active"
  Active={["Disabled", "auto"]}
  Disabled={["Idle", "auto"]}
  whileHover={{ scale: 1.02 }}
  whileClick={{ scale: 0.98 }}
  whileActive={{ duration: 1500 }}
  whileDisabled={{ duration: 2000 }}
>
  <Star />
  Button
</Button>
<div class="text-12 text-black-40">
  说明：点击后状态链 Active -> Disabled -> Idle 自动轮转。
</div>
</div>`,

        logic: ["Motion", "Layout"],
    },
    {
        name: "H2: 启用上下文 (Enable Context)",
        code: `H2
<div class="flex-col gap-8">
    <div class="flex-row gap-8 items-center">
        <Button size="lg" variant="outline">
            <Icon><FourLeafClover /></Icon>
            enableContext 默认 true
        </Button>
        <Button size="lg" variant="outline" enableContext={false}>
            <Icon><FourLeafClover /></Icon>
            enableContext=false
        </Button>
    </div>
    <div class="text-12 text-black-40">
        说明：左侧 Icon 会继承 Button 的 size=lg（约24）；右侧关闭 context 后回退默认尺寸（16）。
    </div>
	</div>`,
        logic: ["Context", "Capability"],
    },
    {
        name: "Custom 00-48-19",
        code: `<Button><Spinner/>Loading...</Button>`,
        logic: ["UserCreated"],
    },

    {
        name: "Custom 00-42-34",
        code: `<section class=" flex flex-col items-center p-40 gap-16 justify-center">
    <div class="flex gap-8 flex-row items-center">
        <Button
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button>Default</Button>
        <Button variant="gray">Gray</Button>
        <Button variant="filled">Filled</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="borderless">Borderless</Button>
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button disabled
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button disabled>Default</Button>
        <Button disabled variant="gray">Gray</Button>
        <Button disabled variant="filled">Filled</Button>
        <Button disabled variant="outline">Outline</Button>
        <Button disabled variant="borderless">Borderless</Button>
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button size="md"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button size="md">Default</Button>
        <Button size="md" variant="gray">Gray</Button>
        <Button size="md" variant="filled">Filled</Button>
        <Button size="md" variant="outline">Outline</Button>
        <Button size="md" variant="borderless">Borderless</Button>
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button size="lg">Default</Button>
        <Button size="lg" variant="gray">Gray</Button>
        <Button size="lg" variant="filled">Filled</Button>
        <Button size="lg" variant="outline">Outline</Button>
        <Button size="lg" variant="borderless">Borderless</Button>
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button
            ><Icon>
                <FourLeafClover />
            </Icon>Default</Button
        >
        <Button variant="gray"
            ><Icon>
                <FourLeafClover />
            </Icon>Gray</Button
        >
        <Button variant="filled"
            ><Icon>
                <FourLeafClover />
            </Icon>Filled</Button
        >
        <Button variant="outline"
            ><Icon>
                <FourLeafClover />
            </Icon>Outline</Button
        >
        <Button variant="borderless"
            ><Icon>
                <FourLeafClover />
            </Icon>Borderless</Button
        >
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button size="md"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button size="md"
            ><Icon>
                <FourLeafClover />
            </Icon>Default</Button
        >
        <Button variant="gray" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon>Gray</Button
        >
        <Button variant="filled" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon>Filled</Button
        >
        <Button variant="outline" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon>Outline</Button
        >
        <Button variant="borderless" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon>Borderless</Button
        >
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon>Default</Button
        >
        <Button variant="gray" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon>Gray</Button
        >
        <Button iconOnly aria-label="四叶草" variant="filled" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon>Filled</Button
        >
        <Button iconOnly aria-label="四叶草" variant="outline" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon>Outline</Button
        >
        <Button iconOnly aria-label="四叶草" variant="borderless" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon>Borderless</Button
        >
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="gray"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="filled"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="outline"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="borderless"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button size="md"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="gray" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="filled" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="outline" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="borderless" size="md"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
    </div>
    <div class="flex gap-8 flex-row items-center">
        <Button size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="gray" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="filled" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="outline" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
        <Button variant="borderless" size="lg"
            ><Icon>
                <FourLeafClover />
            </Icon></Button
        >
    </div>
</section>`,
        logic: ["UserCreated"],
    },
    {
        name: "Custom 23-00-59",
        code: `<Button bare iconOnly aria-label="四叶草"><FourLeafClover size={16} /></Button>
<Button bare iconOnly aria-label="四叶草"><FourLeafClover size={20} /></Button>
<Button bare iconOnly aria-label="四叶草"><FourLeafClover size={24} /></Button>
<Button bare iconOnly aria-label="四叶草"><FourLeafClover size={32} /></Button>
<Button bare iconOnly aria-label="四叶草"><FourLeafClover size={40} /></Button>
<Button bare iconOnly aria-label="四叶草"><FourLeafClover size={48} /></Button>
<Button bare iconOnly aria-label="四叶草"><FourLeafClover size={80} /></Button>
<Button bare>文字</Button>`,
        logic: ["UserCreated"],
    },] as const;
