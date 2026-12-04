// Frame owns state; Button children are parameterless snippets.
export const examples = [
    {
        "name": "A1: 点赞计数与位数变化",
        "code": "A1\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber2 value={currentState === \"Active\" ? 129 : 128} class=\"text-32\" />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "128 与 129 切换；440ms 弹簧过冲落位与 1.15em 柔边羽化遮罩。",
            "interaction": "切换按钮后观察回弹手感与终态；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    },
    {
        "name": "A2: 位数增减与同步滚条",
        "code": "A2\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber2 value={currentState === \"Active\" ? 1000 : 99} class=\"text-32\" />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "99 与 1,000 切换；多数位同步启动，新增数位从 0 滚入并渐显、删除数位滚回 0 并渐隐。",
            "interaction": "切换按钮后观察同步滚动与宽度自然过渡。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    },
    {
        "name": "A3: 录音计时边界",
        "code": "A3\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber2 value={currentState === \"Active\" ? \"01:00\" : \"00:59\"} motionRole=\"timer\" class=\"text-24\" />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "00:59 与 01:00 切换，增加上滚、减少下滚，冒号保持。",
            "interaction": "切换按钮后观察 60 进制边界滚动与弹簧收尾。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    },
    {
        "name": "A4: 负数与反向",
        "code": "A4\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<Frame row class=\"gap-16\"><RollingNumber2 value={currentState === \"Active\" ? -2 : -3} /><RollingNumber2 value={currentState === \"Active\" ? -2 : -3} direction=\"reverse\" /></Frame>\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "负数增加上滚；反向实例方向相反。",
            "interaction": "切换按钮后观察正反向弹簧滚条。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    },
    {
        "name": "A5: 货币与颜色",
        "code": "A5\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber2 value={currentState === \"Active\" ? 1235.67 : 1234.5} format={{ style: \"currency\", currency: \"USD\" }} locales=\"en-US\" motionColor=\"Purple\" color=\"Primary\" />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "金额格式完整；保留符号和数字也按从左到右回落颜色。",
            "interaction": "切换按钮后观察全文颜色回落与弹簧滚条。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    },
    {
        "name": "A6: 静态与减少动效",
        "code": "A6\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber2 value={currentState === \"Active\" ? 8 : 2} animated={false} /><RollingNumber2 value={currentState === \"Active\" ? 8 : 2} respectMotionPreference={true} />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "左侧直接更新；系统减少动效开启时右侧也直接更新。",
            "interaction": "切换按钮后验证静态与减少动效退化。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    },
    {
        "name": "A7: 排版与角色",
        "code": "A7\n<Field><RollingNumber2 as=\"label\" value=\"Count 42\" motionRole=\"text\" font=\"--font-mono\" size=\"--text-16\" lineHeight=\"--leading-16\" weight={600} align=\"right\" /><Input value=\"42\" /></Field>",
        "expected": {
            "render": "继承 Frame 角色与排版；混合文本不进行数字推断。",
            "interaction": "核对字号、字重、右对齐与直系 label 角色。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    },
    {
        "name": "A8: 文字进退场与方向",
        "code": "A8\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<Frame row class=\"gap-16\"><RollingNumber2 value={currentState === \"Active\" ? \"Code\" : \"Creative\"} motionRole=\"text\" class=\"text-24\" /><RollingNumber2 value={currentState === \"Active\" ? \"Code\" : \"Creative\"} motionRole=\"text\" direction=\"reverse\" class=\"text-24\" /></Frame>\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "Creative 与 Code 切换时保留相同前后缀，变化文字在羽化遮罩内按弹簧曲线纵向进退场并渐显／渐隐。",
            "interaction": "点击切换按钮观察正反方向文字弹簧进退场，并与 RollingNumber 对比。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber2"
        ]
    }
] as const;
