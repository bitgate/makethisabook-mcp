# AGENTS.md

## Layout

- `src/index.ts`: Dual-mode entrypoint (stdio MCP server by default or via `mcp` / `--mcp`, CLI subcommands otherwise).
- `src/server.ts`: MCP server (`makethisabook-kdp-tools`) registering the 6 KDP & MakeThisABook tools.
- `src/cli.ts`: Zero-dependency CLI parser and handlers (`spine`, `margins`, `royalty`, `preflight`, `init`, `--version`, `--help`).
- `src/kdp.ts`: Official Amazon KDP paperback formulas (16 trims, 4 paper types, 5 marketplaces, spine, cover wrap, gutter, royalty, preflight).
- `src/templates.ts`: Standalone and project-scaffold Typst (`book.typ` + `cover.typ`) generators.
- `src/catalog.ts`: MakeThisABook plans, pricing, supported trims, export formats, and free browser tools.
- `src/version.ts`: Single source of truth for `VERSION` (must match `package.json`).
- `scripts/bundle.mjs`: esbuild bundler producing the committed `dist/index.js` (`--check` fails on drift).
- `server.json` & `glama.json`: Official MCP Registry and Glama server descriptors.
- `skills/makethisabook/SKILL.md`: Agent Skill specification.

## Rules

- Keep zero runtime `dependencies` in `package.json` and do NOT add `prepare`/`build`/`postinstall` scripts so `npx -y github:bitgate/makethisabook-mcp` runs instantly.
- Whenever `src/` changes, run `npm run bundle`, `npm run typecheck`, `npm run bundle:check`, and `npm test`, and commit the updated `dist/index.js`.
- Import Zod as `import * as z from "zod"` to keep the bundle small.
