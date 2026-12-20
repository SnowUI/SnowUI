# SnowUI Components — AI Entry

`@snowui-design-system/components` is the official Svelte 5 UI component and block package for SnowUI.

## Where to Find Documentation (npm vs. GitHub vs. Online)

- **Package overview & quick start**: [README.md](./README.md)
- **Machine-readable component catalog**: [component-catalog.json](./component-catalog.json) (shipped in both npm and GitHub)
- **Remote MCP server (Streamable HTTP)**: `https://snowui.dev/mcp` (`snowui_search`, `snowui_component`, `snowui_examples`, `snowui_setup`)
- **Agent Skill (Claude Code / Cursor / Codex / Antigravity)**: install via `npx skills add SnowUI/SnowUI` or read [skills/snowui/SKILL.md](./skills/snowui/SKILL.md) (`https://snowui.dev/skills/snowui/SKILL.md`)
- **Zero-install CLI (Node.js 22+)**: download `https://snowui.dev/snowui.mjs` and run `node snowui.mjs help`
- **Online AI documentation (HTTPS)**: https://snowui.dev/llms-en.txt (Simplified Chinese: https://snowui.dev/llms.txt)
- **GitHub & source archive offline docs**: `./docs/README.md` (Simplified Chinese: `./docs/zh/README.md`) — present in `https://github.com/SnowUI/SnowUI` and source archives (`docs/components/<slug>.md`), **not** inside `node_modules`
- **Applicable license**: [LICENSE](./LICENSE) (`SnowUI-Commercial-2.4.0`, Open Core + paid Pro source; **not** MIT or open-source)

## Runtime Package vs. Source Repository

- **Installed npm package (`node_modules/@snowui-design-system/components`)**: ships compiled client/server Svelte 5 modules (`dist/client`, `dist/server`) for the 50 Free Core components, shared stylesheet entrypoints (`@snowui-design-system/components/styles`), `./component-catalog.json`, `./AGENTS.md`, `./llms.txt`, `./skills/snowui/SKILL.md`, and `./LICENSE`. Do **not** look for `src/` or `docs/` inside `node_modules`; query component APIs, styles, types, and examples via `https://snowui.dev/mcp`, `https://snowui.dev/snowui.mjs`, or https://snowui.dev/llms-en.txt.
- **Public Free repository (`SnowUI/SnowUI`) vs. Paid Pro source archive**: `SnowUI/SnowUI` hosts the 50 Free Core components and public documentation. The remaining 37 Pro components & blocks and the full 87+ component raw source archive are unlocked with a Pro or Team purchase at `https://snowui.dev/pricing` and downloaded from `https://snowui.dev/account`.
- Import components and blocks from `@snowui-design-system/components` and load `@snowui-design-system/components/styles` once at the application entry.

The 50 Free Core exports include Gradient and the deprecated ThemeButton alias for ColorSchemeButton (49 distinct implementations). GradientMotion belongs to Pro.

## Consumer Guidelines for AI

1. Search `./component-catalog.json` (`intents`, `aliases`, `tier`, `whenToUse`, `avoidWhen`, `related`) before creating custom page DOM or CSS.
2. Prefer documented public Props, Snippets, events, and `parts` over overriding internal DOM or private classes.
3. Read the matched component's public API, types, and composition reference (`./docs/components/<slug>.md` in a repo checkout, or `https://snowui.dev/llms/en/components/<slug>.md` / MCP `snowui_component` when using the npm package) before writing code.

## License Summary

- **Free Core (50 components)**: Free for unlimited personal, commercial, and open-source projects with no signup required.
- **Pro / Team (All 87+ components, full raw source & permanent Figma)**: Available as a one-time perpetual purchase at `https://snowui.dev/pricing`. Full terms: [LICENSE](./LICENSE) (`https://snowui.dev/LICENSE`).
- Keep `@license` and `LICENSE` notices intact; do not redistribute paid Pro source publicly or repackage SnowUI into a competing component library.
