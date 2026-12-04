// Frame owns state; Button children are parameterless snippets.
export const examples = [
    {
        "name": "A1: 计数与位数变化",
        "code": "A1\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber value={currentState === \"Active\" ? 1000 : 99} class=\"text-32\" />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "99 与 1,000 切换；新增数位从 0 滚入并渐显、删除数位滚回 0 并渐隐，逗号随趋势纵向进退场、宽度自然变化。",
            "interaction": "切换按钮后观察滚动及最终文本；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    },
    {
        "name": "A2: 录音计时边界",
        "code": "A2\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber value={currentState === \"Active\" ? \"01:00\" : \"00:59\"} motionRole=\"timer\" class=\"text-24\" />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "00:59 与 01:00 切换，增加上滚、减少下滚，冒号保持。",
            "interaction": "切换按钮后观察滚动及最终文本；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    },
    {
        "name": "A3: 负数与反向",
        "code": "A3\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<Frame row class=\"gap-16\"><RollingNumber value={currentState === \"Active\" ? -2 : -3} /><RollingNumber value={currentState === \"Active\" ? -2 : -3} direction=\"reverse\" /></Frame>\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "负数增加上滚；反向实例方向相反。",
            "interaction": "切换按钮后观察滚动及最终文本；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    },
    {
        "name": "A4: 货币与颜色",
        "code": "A4\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber value={currentState === \"Active\" ? 1235.67 : 1234.5} format={{ style: \"currency\", currency: \"USD\" }} locales=\"en-US\" motionColor=\"Purple\" color=\"Primary\" />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "金额格式完整；保留符号和数字也按从左到右回落颜色。",
            "interaction": "切换按钮后观察滚动及最终文本；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    },
    {
        "name": "A5: 补零与慢速观察",
        "code": "A5\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber value={currentState === \"Active\" ? 0 : 59} motionRole=\"countdown\" format={{ minimumIntegerDigits: 2 }} transition={{ duration: 1200, layoutDuration: 900 }} />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "补零后两位计时数值；慢速观察跨界滚动。",
            "interaction": "切换按钮后观察滚动及最终文本；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    },
    {
        "name": "A6: 静态与减少动效",
        "code": "A6\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<RollingNumber value={currentState === \"Active\" ? 8 : 2} animated={false} /><RollingNumber value={currentState === \"Active\" ? 8 : 2} respectMotionPreference={true} />\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "左侧直接更新；系统减少动效开启时右侧也直接更新。",
            "interaction": "切换按钮后观察滚动及最终文本；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    },
    {
        "name": "A7: 排版与角色",
        "code": "A7\n<Field><RollingNumber as=\"label\" value=\"Count 42\" motionRole=\"text\" font=\"--font-mono\" size=\"--text-16\" lineHeight=\"--leading-16\" weight={600} align=\"right\" /><Input value=\"42\" /></Field>",
        "expected": {
            "render": "继承 Frame 角色与排版；混合文本不进行数字推断。",
            "interaction": "切换按钮后观察滚动及最终文本；连续切换验证中断接续。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    },
    {
        "name": "A8: 文字进退场与方向",
        "code": "A8\n<Frame Click={{ Idle: \"Active\", Active: \"Idle\" }}>\n    {#snippet children({ currentState })}\n        <Button aria-label=\"Toggle value\" aria-pressed={currentState === \"Active\"}>\n<Frame row class=\"gap-16\"><RollingNumber value={currentState === \"Active\" ? \"Code\" : \"Creative\"} motionRole=\"text\" class=\"text-24\" /><RollingNumber value={currentState === \"Active\" ? \"Code\" : \"Creative\"} motionRole=\"text\" direction=\"reverse\" class=\"text-24\" /></Frame>\n        </Button>\n    {/snippet}\n</Frame>",
        "expected": {
            "render": "Creative 与 Code 切换时保留相同前后缀，变化文字沿方向在遮罩内纵向进退场并渐显／渐隐，两侧方向相反。",
            "interaction": "点击切换按钮观察正向与反向的文字进退场与水平 FLIP，连续切换后收口为干净终态。"
        },
        "logic": [
            "TextMotion",
            "RollingNumber"
        ]
    }
] as const;
