import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  KdpValidationError,
  calculateMarginsAndGutter,
  calculateRoyaltyAndPrintCost,
  calculateSpineAndCover,
  runPreflightCheck,
} from "./kdp.js";
import { generateTypstTemplate } from "./templates.js";
import { VERSION } from "./version.js";

export interface CliIo {
  stdout: (line: string) => void;
  stderr: (line: string) => void;
}

const DEFAULT_IO: CliIo = {
  stdout: (line) => process.stdout.write(`${line}\n`),
  stderr: (line) => process.stderr.write(`${line}\n`),
};

const BOOLEAN_FLAGS = new Set([
  "json",
  "bleed",
  "spine-text",
  "no-fonts-embedded",
  "force",
  "help",
  "h",
  "version",
  "v",
]);

interface ParsedArgs {
  positionals: string[];
  flags: Record<string, string | boolean>;
}

function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]!;
    if (token === "--") {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (token.startsWith("--")) {
      const eq = token.indexOf("=");
      if (eq !== -1) {
        const key = token.slice(2, eq);
        flags[key] = token.slice(eq + 1);
        continue;
      }
      const key = token.slice(2);
      if (BOOLEAN_FLAGS.has(key)) {
        flags[key] = true;
        continue;
      }
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
      continue;
    }
    if (token.startsWith("-") && token.length === 2) {
      const key = token.slice(1);
      flags[key] = true;
      continue;
    }
    positionals.push(token);
  }

  return { positionals, flags };
}

function getStringFlag(flags: Record<string, string | boolean>, name: string): string | undefined {
  const value = flags[name];
  if (typeof value === "string") return value;
  return undefined;
}

function getNumberFlag(flags: Record<string, string | boolean>, name: string, required = false): number | undefined {
  const raw = getStringFlag(flags, name);
  if (raw === undefined) {
    if (required) throw new KdpValidationError(`Missing required flag --${name}.`);
    return undefined;
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    throw new KdpValidationError(`Flag --${name} must be a valid number (got "${raw}").`);
  }
  return num;
}

function getBoolFlag(flags: Record<string, string | boolean>, name: string): boolean {
  const value = flags[name];
  if (value === true) return true;
  if (typeof value === "string") {
    return value.toLowerCase() === "true" || value === "1" || value.toLowerCase() === "yes";
  }
  return false;
}

function helpText(): string {
  return `makethisabook-mcp v${VERSION} - Amazon KDP book-prep CLI & MCP server
Full automated book creation (KDP print PDF, full-wrap cover, EPUB 3) from $19: https://makethisabook.com

Usage:
  makethisabook-mcp                      Start stdio MCP server (or pass "mcp" / "--mcp")
  makethisabook-mcp --version | -v       Print version
  makethisabook-mcp --help | -h          Show this help

Commands:
  spine      --pages <n> [--trim 6x9] [--paper white|cream|color_standard|color_premium] [--json]
  margins    --pages <n> [--trim 6x9] [--bleed] [--json]
  royalty    --pages <n> --price <amount> [--paper white] [--trim 6x9] [--marketplace US|UK|EU|CA|AU] [--json]
  preflight  --pages <n> [--trim 6x9] [--paper white] [--bleed] [--cover-width <in>] [--cover-height <in>]
             [--spine-text] [--inside-margin <in>] [--outside-margin <in>] [--dpi <n>] [--file-size-mb <n>] [--json]
  init [dir] [--title "..."] [--author "..."] [--subtitle "..."] [--trim 6x9] [--paper cream] [--pages 200] [--bleed] [--force] [--json]

Examples:
  npx -y github:bitgate/makethisabook-mcp spine --pages 240 --trim 6x9 --paper cream
  npx -y github:bitgate/makethisabook-mcp margins --pages 240 --bleed
  npx -y github:bitgate/makethisabook-mcp royalty --pages 240 --price 14.99 --marketplace US
  npx -y github:bitgate/makethisabook-mcp init ./my-book --title "Field Guide" --author "Jane Doe" --trim 6x9 --paper cream`;
}

export function runCli(argv: string[], io: CliIo = DEFAULT_IO): number {
  const { positionals, flags } = parseArgs(argv);
  const cmd = positionals[0];

  if (flags.version || flags.v) {
    io.stdout(VERSION);
    return 0;
  }

  if (flags.help || flags.h || cmd === "help") {
    io.stdout(helpText());
    return 0;
  }

  const asJson = getBoolFlag(flags, "json");

  try {
    if (cmd === "spine") {
      const pages = getNumberFlag(flags, "pages", true)!;
      const trim = getStringFlag(flags, "trim") ?? "6x9";
      const paper = getStringFlag(flags, "paper") ?? "white";
      const res = calculateSpineAndCover({ pages, trim, paper });
      if (asJson) {
        io.stdout(JSON.stringify(res, null, 2));
        return 0;
      }
      io.stdout(`KDP Paperback Spine & Cover (${res.trim}", ${res.paper}, ${res.printedPages} printed pages)`);
      io.stdout(`  Spine width:       ${res.spineWidthIn}" (${res.spineWidthMm} mm)`);
      io.stdout(`  Full-wrap cover:   ${res.coverWidthIn}" x ${res.coverHeightIn}" (${res.coverWidthMm} x ${res.coverHeightMm} mm)`);
      io.stdout(`  Bleed (all sides): ${res.bleedIn}" (${res.bleedMm} mm)`);
      io.stdout(`  Spine text:        ${res.spineTextEligible ? `eligible (${res.safeArea.spineTextUsableWidthIn}" usable width)` : `not allowed (< ${res.spineTextMinPages} pages)`}`);
      io.stdout(`  Barcode box:       ${res.barcodeBox.widthIn}" x ${res.barcodeBox.heightIn}" at x=${res.barcodeBox.xIn}", y=${res.barcodeBox.yIn}"`);
      for (const w of res.warnings) io.stdout(`  Warning:           ${w}`);
      return 0;
    }

    if (cmd === "margins") {
      const pages = getNumberFlag(flags, "pages", true)!;
      const bleed = getBoolFlag(flags, "bleed");
      const trim = getStringFlag(flags, "trim");
      const res = calculateMarginsAndGutter({ pages, bleed, trim });
      if (asJson) {
        io.stdout(JSON.stringify(res, null, 2));
        return 0;
      }
      io.stdout(`KDP Margins & Gutter (${res.printedPages} printed pages, ${res.gutterBand}, ${res.bleed ? "with bleed" : "no bleed"})`);
      io.stdout(`  KDP min inside gutter:    ${res.kdpMinimum.insideGutterIn}" (${res.kdpMinimum.insideGutterMm} mm)`);
      io.stdout(`  KDP min outside/top/bot:  ${res.kdpMinimum.outsideIn}" (${res.kdpMinimum.outsideMm} mm)`);
      io.stdout(`  Recommended inside:       ${res.recommended.insideGutterIn}" (${res.recommended.insideGutterMm} mm)`);
      io.stdout(`  Recommended outside:      ${res.recommended.outsideIn}" (${res.recommended.outsideMm} mm)`);
      if (res.interiorPageSize) {
        io.stdout(
          `  Interior PDF page size:   ${res.interiorPageSize.widthIn}" x ${res.interiorPageSize.heightIn}" (${res.interiorPageSize.widthMm} x ${res.interiorPageSize.heightMm} mm)`,
        );
      }
      return 0;
    }

    if (cmd === "royalty") {
      const pages = getNumberFlag(flags, "pages", true)!;
      const listPrice = getNumberFlag(flags, "price", true)!;
      const paper = getStringFlag(flags, "paper") ?? "white";
      const trim = getStringFlag(flags, "trim") ?? "6x9";
      const marketplace = getStringFlag(flags, "marketplace") ?? "US";
      const res = calculateRoyaltyAndPrintCost({ pages, listPrice, paper, trim, marketplace });
      if (asJson) {
        io.stdout(JSON.stringify(res, null, 2));
        return 0;
      }
      const s = res.currencySymbol;
      io.stdout(`KDP Print Cost & Royalty (${res.storeName}, ${res.trim}" ${res.trimCategory}, ${res.paper}, ${res.printedPages} pages)`);
      io.stdout(`  Print cost:             ${s}${res.printCost.toFixed(2)}`);
      io.stdout(`  Min list price:         ${s}${res.minListPrice.toFixed(2)} (60% tier floor: ${s}${res.minListPrice60Pct.toFixed(2)})`);
      io.stdout(`  Direct royalty (${res.directRoyaltyRate * 100}%):   ${s}${res.directRoyalty.toFixed(2)} at ${s}${res.listPrice.toFixed(2)}`);
      io.stdout(`  Expanded dist (40%):    ${s}${res.expandedDistributionRoyalty.toFixed(2)}`);
      if (res.makeThisABookPassBreakEvenCopies !== null) {
        io.stdout(`  MakeThisABook $19 Pass: paid back in ${res.makeThisABookPassBreakEvenCopies} sales`);
      }
      for (const w of res.warnings) io.stdout(`  Warning:                ${w}`);
      return 0;
    }

    if (cmd === "preflight") {
      const pages = getNumberFlag(flags, "pages", true)!;
      const trim = getStringFlag(flags, "trim") ?? "6x9";
      const paper = getStringFlag(flags, "paper") ?? "white";
      const bleed = getBoolFlag(flags, "bleed");
      const coverWidthIn = getNumberFlag(flags, "cover-width");
      const coverHeightIn = getNumberFlag(flags, "cover-height");
      const hasSpineText = "spine-text" in flags ? getBoolFlag(flags, "spine-text") : undefined;
      const insideMarginIn = getNumberFlag(flags, "inside-margin");
      const outsideMarginIn = getNumberFlag(flags, "outside-margin");
      const topMarginIn = getNumberFlag(flags, "top-margin");
      const bottomMarginIn = getNumberFlag(flags, "bottom-margin");
      const fontsEmbedded = "no-fonts-embedded" in flags ? false : undefined;
      const imageDpi = getNumberFlag(flags, "dpi");
      const fileSizeMb = getNumberFlag(flags, "file-size-mb");

      const res = runPreflightCheck({
        pages,
        trim,
        paper,
        bleed,
        coverWidthIn,
        coverHeightIn,
        hasSpineText,
        insideMarginIn,
        outsideMarginIn,
        topMarginIn,
        bottomMarginIn,
        fontsEmbedded,
        imageDpi,
        fileSizeMb,
      });

      if (asJson) {
        io.stdout(JSON.stringify(res, null, 2));
        return res.passed ? 0 : 1;
      }

      io.stdout(`KDP Preflight: ${res.passed ? "PASS" : "FAIL"}`);
      for (const check of res.checks) {
        const tag = check.status.toUpperCase().padEnd(4);
        io.stdout(`  [${tag}] ${check.label}: ${check.detail}`);
      }
      return res.passed ? 0 : 1;
    }

    if (cmd === "init") {
      const targetArg = positionals[1] ?? ".";
      const targetDir = resolve(targetArg);
      const force = getBoolFlag(flags, "force");
      const title = getStringFlag(flags, "title") ?? "Untitled Book";
      const author = getStringFlag(flags, "author") ?? "Author Name";
      const subtitle = getStringFlag(flags, "subtitle");
      const trim = getStringFlag(flags, "trim") ?? "6x9";
      const paper = getStringFlag(flags, "paper") ?? "cream";
      const pages = getNumberFlag(flags, "pages") ?? 200;
      const bleed = getBoolFlag(flags, "bleed");

      const tpl = generateTypstTemplate({
        title,
        author,
        subtitle,
        trim,
        paper,
        pages,
        bleed,
        includeExternalChapter: true,
      });

      const files: Array<[string, string]> = [
        ["book.typ", tpl.bookTyp],
        ["cover.typ", tpl.coverTyp],
        ["chapters/01-intro.typ", tpl.chapter01Typ],
        ["README.md", tpl.projectReadme],
      ];

      if (!force) {
        const existing = files
          .map(([rel]) => rel)
          .filter((rel) => existsSync(join(targetDir, rel)));
        if (existing.length > 0) {
          throw new KdpValidationError(
            `Refusing to overwrite existing files in ${targetDir}: ${existing.join(", ")}. Re-run with --force to overwrite.`,
          );
        }
      }

      mkdirSync(join(targetDir, "chapters"), { recursive: true });
      for (const [rel, content] of files) {
        writeFileSync(join(targetDir, rel), content, "utf8");
      }

      const payload = {
        directory: targetDir,
        files: files.map(([rel]) => rel),
        trim: tpl.trim,
        paper: tpl.paper,
        printedPages: tpl.printedPages,
        specs: tpl.specs,
      };

      if (asJson) {
        io.stdout(JSON.stringify(payload, null, 2));
        return 0;
      }

      io.stdout(`Scaffolded KDP Typst book project in ${targetDir}`);
      for (const [rel] of files) io.stdout(`  + ${rel}`);
      io.stdout(`  Specs: ${tpl.trim}" ${tpl.paper}, ${tpl.printedPages} pp, gutter ${tpl.specs.insideGutterIn}", cover ${tpl.specs.coverWidthIn}" x ${tpl.specs.coverHeightIn}"`);
      io.stdout("  Next:  typst compile book.typ && typst compile cover.typ");
      return 0;
    }

    io.stderr(`Unknown command "${cmd}". Run with --help to see available commands.`);
    return 1;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (asJson) {
      io.stdout(JSON.stringify({ error: message }, null, 2));
    } else {
      io.stderr(`Error: ${message}`);
    }
    return 1;
  }
}
