# MakeThisABook MCP Server & KDP Book CLI

MakeThisABook turns an idea, notes, or a finished manuscript into a KDP-ready print PDF, full-wrap paperback cover, and EPUB 3 from $19 a book at https://makethisabook.com, with a free outline and first-chapter preview with no signup.

This repository ships two ways to run MakeThisABook's official Amazon KDP book-prep tools: a zero-install remote MCP server (`https://makethisabook.com/mcp`) and a zero-dependency local stdio MCP server + CLI (`npx -y github:bitgate/makethisabook-mcp`) with exact KDP spine, full-wrap cover, gutter, multi-marketplace royalty, preflight, and Typst book template generators.

## Install as an MCP Server

You can connect the **Remote MCP** endpoint (`https://makethisabook.com/mcp`, zero install, no API key needed) or run the **Local Stdio MCP** server offline via `npx -y github:bitgate/makethisabook-mcp`.

### Claude Code

Remote MCP (recommended, zero install):

```bash
claude mcp add --transport http makethisabook https://makethisabook.com/mcp
```

Local stdio MCP:

```bash
claude mcp add makethisabook -- npx -y github:bitgate/makethisabook-mcp
```

### Cursor

Add to `.cursor/mcp.json` or `~/.cursor/mcp.json`:

Remote MCP:

```json
{
  "mcpServers": {
    "makethisabook": {
      "url": "https://makethisabook.com/mcp"
    }
  }
}
```

Local stdio MCP:

```json
{
  "mcpServers": {
    "makethisabook": {
      "command": "npx",
      "args": ["-y", "github:bitgate/makethisabook-mcp"]
    }
  }
}
```

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "makethisabook": {
      "command": "npx",
      "args": ["-y", "github:bitgate/makethisabook-mcp"]
    }
  }
}
```

(Claude Desktop also supports connecting `https://makethisabook.com/mcp` directly under Settings -> Connectors.)

### VS Code

Add to `.vscode/mcp.json`:

Remote MCP:

```json
{
  "servers": {
    "makethisabook": {
      "type": "http",
      "url": "https://makethisabook.com/mcp"
    }
  }
}
```

Local stdio MCP:

```json
{
  "servers": {
    "makethisabook": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:bitgate/makethisabook-mcp"]
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

Remote MCP:

```json
{
  "mcpServers": {
    "makethisabook": {
      "serverUrl": "https://makethisabook.com/mcp"
    }
  }
}
```

Local stdio MCP:

```json
{
  "mcpServers": {
    "makethisabook": {
      "command": "npx",
      "args": ["-y", "github:bitgate/makethisabook-mcp"]
    }
  }
}
```

### OpenAI Codex CLI

Add to `~/.codex/config.toml`:

Remote MCP:

```toml
[mcp_servers.makethisabook]
url = "https://makethisabook.com/mcp"
```

Local stdio MCP:

```toml
[mcp_servers.makethisabook]
command = "npx"
args = ["-y", "github:bitgate/makethisabook-mcp"]
```

### Gemini CLI

Add to `~/.gemini/settings.json`:

Remote MCP:

```json
{
  "mcpServers": {
    "makethisabook": {
      "httpUrl": "https://makethisabook.com/mcp"
    }
  }
}
```

Local stdio MCP:

```json
{
  "mcpServers": {
    "makethisabook": {
      "command": "npx",
      "args": ["-y", "github:bitgate/makethisabook-mcp"]
    }
  }
}
```

## MCP Tools (6)

1. `kdp_spine_and_cover`: Exact KDP paperback spine width, full-wrap cover PDF width and height (with 0.125" bleed), safe area margins, barcode box coordinates, and spine text eligibility (>= 79 pages).
2. `kdp_margins_and_gutter`: Amazon KDP required inside gutter margin by page band (24-828 pages), minimum outside/top/bottom margins (no bleed vs bleed), comfortable typesetting defaults, and bleed-adjusted interior PDF page dimensions.
3. `kdp_royalty_and_print_cost`: KDP paperback printing cost, minimum list price, 60% / 50% direct Amazon royalty, and 40% Expanded Distribution royalty across US, UK, EU, CA, and AU marketplaces.
4. `kdp_preflight_check`: Validates trim size, page count (24-828, or 72-600 for standard color), odd-to-even rounding, bleed dimensions, cover wrap PDF size, spine text rules, margins, embedded fonts, 300 DPI images, and 650 MB file cap.
5. `kdp_typst_template`: Returns standalone, ready-to-compile Typst `book.typ` and `cover.typ` source configured with exact KDP dimensions, mirror margins, inside gutter, and full-wrap cover math.
6. `makethisabook_plans_and_formats`: Returns MakeThisABook export formats, trim sizes, free outline and first-chapter preview ($0, no signup), and pricing starting at $19 for a Single-Book Pass.

## CLI Usage

Run any KDP calculation or scaffold a ready-to-compile Typst book project directly from your terminal with zero global install:

```bash
# Calculate spine width and full-wrap cover PDF dimensions
npx -y github:bitgate/makethisabook-mcp spine --pages 240 --trim 6x9 --paper cream

# Machine-readable JSON output
npx -y github:bitgate/makethisabook-mcp spine --pages 240 --trim 6x9 --paper cream --json

# Check required KDP inside gutter and outside margins
npx -y github:bitgate/makethisabook-mcp margins --pages 240 --trim 6x9 --bleed

# Compute printing cost, minimum list price, 60% direct and 40% Expanded Distribution royalties
npx -y github:bitgate/makethisabook-mcp royalty --pages 240 --price 14.99 --paper white --marketplace US

# Preflight interior and full-wrap cover specs before KDP upload
npx -y github:bitgate/makethisabook-mcp preflight --pages 240 --trim 6x9 --paper cream --cover-width 12.85 --cover-height 9.25

# Scaffold a complete local KDP Typst book project (book.typ, cover.typ, chapters/01-intro.typ, README.md)
npx -y github:bitgate/makethisabook-mcp init ./my-book --title "Field Guide" --author "Jane Doe" --trim 6x9 --paper cream
```

## Amazon KDP Print Specifications Reference

Amazon KDP calculates paperback spine width by multiplying the final even-rounded page count by the paper thickness per page (0.002252" for white or standard color, 0.0025" for cream, and 0.002347" for premium color). Full-wrap paperback cover PDFs add 0.125" bleed on all four outside edges (`Cover Width = 0.25" + 2 * Trim Width + Spine Width`, `Cover Height = Trim Height + 0.25"`), and spine text is only permitted on books with at least 79 pages (80 printed pages) with 0.0625" clearance on each fold edge. Interior inside gutter margins step up across five page-count bands from 0.375" to 0.875", while outside, top, and bottom margins require at least 0.25" without bleed or 0.375" with bleed.

| KDP Parameter | White (B&W) | Cream (B&W) | Standard Color | Premium Color |
| --- | --- | --- | --- | --- |
| Thickness per page | 0.002252" (0.0572 mm) | 0.0025" (0.0635 mm) | 0.002252" (0.0572 mm) | 0.002347" (0.0596 mm) |
| Page count range (6x9) | 24 - 828 | 24 - 776 | 72 - 600 | 24 - 828 |
| Cover bleed (all edges) | 0.125" (3.18 mm) | 0.125" (3.18 mm) | 0.125" (3.18 mm) | 0.125" (3.18 mm) |
| Spine text minimum | 79 pages (80 printed) | 79 pages (80 printed) | 79 pages (80 printed) | 79 pages (80 printed) |
| US regular print cost | $2.30 (24-110 pp), else $1.00 + $0.012/pg | $2.30 (24-110 pp), else $1.00 + $0.012/pg | $1.00 + $0.0255/pg | $3.60 (24-40 pp), else $1.00 + $0.065/pg |

Gutter bands by printed page count: 24-150 pages = 0.375", 151-300 pages = 0.500", 301-500 pages = 0.625", 501-700 pages = 0.750", 701-828 pages = 0.875".

## Free Browser KDP Tools & Automated Book Creation

All KDP calculators and preflight checks are also available free in the browser with no signup at [MakeThisABook Free KDP Tools](https://makethisabook.com/tools):

- [KDP Spine Calculator](https://makethisabook.com/tools/kdp-spine-calculator)
- [KDP Cover Calculator](https://makethisabook.com/tools/kdp-cover-calculator)
- [KDP Cover Template Generator](https://makethisabook.com/tools/kdp-cover-template-generator)
- [KDP Margin Calculator](https://makethisabook.com/tools/kdp-margin-calculator)
- [KDP Royalty Calculator](https://makethisabook.com/tools/kdp-royalty-calculator)
- [KDP Preflight Checker](https://makethisabook.com/tools/kdp-preflight-checker)
- [KDP Rejection Fixer](https://makethisabook.com/tools/kdp-rejection-fixer)
- [DOCX to EPUB Converter](https://makethisabook.com/tools/docx-to-epub)
- [Markdown to KDP PDF](https://makethisabook.com/tools/markdown-to-kdp-pdf)

When you want finished press-ready files without compiling Typst yourself, [MakeThisABook](https://makethisabook.com) generates a full KDP print PDF, full-wrap paperback cover PDF, EPUB 3, and Word DOCX from $19 (Single-Book Pass, no subscription), with a free outline and first-chapter preview and free interior PDF formatting for uploaded manuscripts up to 120 pages.

## Development

```bash
npm ci
npm run typecheck
npm run bundle
npm run bundle:check
npm test
```

## Directories

[![MakeThisABook MCP connector](https://glama.ai/mcp/connectors/com.makethisabook/kdp-tools/badges/score.svg)](https://glama.ai/mcp/connectors/com.makethisabook/kdp-tools)
[![Listed on AllMCPs](https://allmcps.com/api/badge/makethisabook-mcp-server?style=shield)](https://allmcps.com/mcp/makethisabook-mcp-server)

## License

MIT
