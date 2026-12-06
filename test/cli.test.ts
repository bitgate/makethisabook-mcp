import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { runCli } from "../src/cli.js";
import { VERSION } from "../src/version.js";

function capture(argv: string[]) {
  const out: string[] = [];
  const err: string[] = [];
  const code = runCli(argv, {
    stdout: (line) => out.push(line),
    stderr: (line) => err.push(line),
  });
  return { code, stdout: out.join("\n"), stderr: err.join("\n") };
}

describe("CLI commands & package metadata", () => {
  it("keeps package.json, src/version.ts, and server.json versions in sync", () => {
    const root = resolve(import.meta.dirname, "..");
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const srv = JSON.parse(readFileSync(join(root, "server.json"), "utf8"));
    const glama = JSON.parse(readFileSync(join(root, "glama.json"), "utf8"));

    expect(pkg.version).toBe(VERSION);
    expect(srv.version).toBe(VERSION);
    expect(pkg.dependencies).toBeUndefined();
    expect(pkg.scripts.prepare).toBeUndefined();
    expect(pkg.scripts.build).toBeUndefined();
    expect(pkg.scripts.postinstall).toBeUndefined();
    expect(glama.maintainers).toContain("aristotaloss");
  });

  it("handles --version and --help", () => {
    const v = capture(["--version"]);
    expect(v.code).toBe(0);
    expect(v.stdout).toBe(VERSION);

    const h = capture(["--help"]);
    expect(h.code).toBe(0);
    expect(h.stdout).toContain("https://makethisabook.com");
    expect(h.stdout).toContain("spine");
    expect(h.stdout).toContain("init");
  });

  it("runs spine, margins, royalty, and preflight subcommands", () => {
    const spine = capture(["spine", "--pages", "240", "--trim", "6x9", "--paper", "cream", "--json"]);
    expect(spine.code).toBe(0);
    const spineJson = JSON.parse(spine.stdout);
    expect(spineJson.spineWidthIn).toBe(0.6);
    expect(spineJson.coverWidthIn).toBe(12.85);

    const margins = capture(["margins", "--pages", "240", "--bleed", "--json"]);
    expect(margins.code).toBe(0);
    const marginsJson = JSON.parse(margins.stdout);
    expect(marginsJson.kdpMinimum.insideGutterIn).toBe(0.5);
    expect(marginsJson.kdpMinimum.outsideIn).toBe(0.375);

    const royalty = capture(["royalty", "--pages", "240", "--price", "14.99", "--paper", "white", "--marketplace", "US", "--json"]);
    expect(royalty.code).toBe(0);
    const royaltyJson = JSON.parse(royalty.stdout);
    expect(royaltyJson.printCost).toBe(3.88);
    expect(royaltyJson.directRoyalty).toBe(5.11);

    const preflightOk = capture([
      "preflight",
      "--pages",
      "240",
      "--trim",
      "6x9",
      "--paper",
      "cream",
      "--cover-width",
      "12.85",
      "--cover-height",
      "9.25",
      "--json",
    ]);
    expect(preflightOk.code).toBe(0);
    expect(JSON.parse(preflightOk.stdout).passed).toBe(true);

    const preflightBad = capture([
      "preflight",
      "--pages",
      "60",
      "--trim",
      "6x9",
      "--paper",
      "white",
      "--spine-text",
      "--json",
    ]);
    expect(preflightBad.code).toBe(1);
    expect(JSON.parse(preflightBad.stdout).passed).toBe(false);
  });

  it("scaffolds a local KDP Typst book project with init and guards overwrite", () => {
    const dir = mkdtempSync(join(tmpdir(), "mtab-init-"));
    try {
      const created = capture([
        "init",
        dir,
        "--title",
        "Practical Rust",
        "--author",
        "Jane Doe",
        "--trim",
        "6x9",
        "--paper",
        "cream",
        "--pages",
        "240",
        "--json",
      ]);
      expect(created.code).toBe(0);
      expect(existsSync(join(dir, "book.typ"))).toBe(true);
      expect(existsSync(join(dir, "cover.typ"))).toBe(true);
      expect(existsSync(join(dir, "chapters/01-intro.typ"))).toBe(true);
      expect(existsSync(join(dir, "README.md"))).toBe(true);

      const book = readFileSync(join(dir, "book.typ"), "utf8");
      const cover = readFileSync(join(dir, "cover.typ"), "utf8");
      expect(book).toContain('#include "chapters/01-intro.typ"');
      expect(cover).toContain("total-w = 12.85in");

      const second = capture(["init", dir, "--title", "Overwrite Attempt"]);
      expect(second.code).toBe(1);
      expect(second.stderr).toContain("Refusing to overwrite");

      const forced = capture(["init", dir, "--title", "Forced Title", "--force"]);
      expect(forced.code).toBe(0);
      expect(readFileSync(join(dir, "book.typ"), "utf8")).toContain("Forced Title");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
