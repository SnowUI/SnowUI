# SnowUI Components

A Svelte 5 component and block library for building interfaces, dashboards, and admin panels.

- Interactive component docs & live previews: https://snowui.dev/components
- Repository public documentation: `docs/README.md` (Simplified Chinese: `docs/zh/README.md` — in `https://github.com/SnowUI/SnowUI` & source archives)
- Online AI documentation: https://snowui.dev/llms-en.txt (Simplified Chinese: https://snowui.dev/llms.txt | MCP: `https://snowui.dev/mcp` | Skill: `npx skills add SnowUI/SnowUI` | CLI: `https://snowui.dev/snowui.mjs`)
- Package AI entry, Agent Skill & component catalog: [AGENTS.md](./AGENTS.md) | [skills/snowui/SKILL.md](./skills/snowui/SKILL.md) | [component-catalog.json](./component-catalog.json)
- License: [LICENSE](./LICENSE)

## Install

```sh
pnpm add @snowui-design-system/components
```

Import components and load the package stylesheet once at your application entry:

```svelte
<script lang="ts">
  import { Button } from '@snowui-design-system/components';
  import '@snowui-design-system/components/styles';
</script>

<Button>Continue</Button>
```

## Free Core vs. Pro Source

- **Published npm package & public repository (`@snowui-design-system/components` / `https://github.com/SnowUI/SnowUI`)**: ships the 50 Free Core Svelte 5 components (compiled `dist/`, shared styles, [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), [skills/snowui/SKILL.md](./skills/snowui/SKILL.md), and [component-catalog.json](./component-catalog.json)), free for unlimited personal, commercial, and open-source projects with no signup required.
- **Pro / Team (`https://snowui.dev/pricing`)**: unlocks all 37 Pro components & blocks (Charts, Table/DataTable, Sidebar, SearchPopup, Motion, and more), the full 87+ component editable source archive downloaded from `https://snowui.dev/account`, and permanent SnowUI Figma source files.
