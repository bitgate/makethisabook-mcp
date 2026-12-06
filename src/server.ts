import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import { getMakeThisABookPlansAndFormats } from "./catalog.js";
import {
  KDP_TRIMS,
  MARKETPLACES,
  PAPER_TYPES,
  calculateMarginsAndGutter,
  calculateRoyaltyAndPrintCost,
  calculateSpineAndCover,
  runPreflightCheck,
} from "./kdp.js";
import { generateTypstTemplate } from "./templates.js";
import { VERSION } from "./version.js";

const TRIM_LIST = Object.keys(KDP_TRIMS).join(", ");
const PAPER_ENUM = z.enum(PAPER_TYPES as [string, ...string[]]);
const MARKETPLACE_ENUM = z.enum(MARKETPLACES as [string, ...string[]]);

function jsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({ error: message }, null, 2),
      },
    ],
  };
}

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "makethisabook-kdp-tools",
    version: VERSION,
  });

  server.registerTool(
    "kdp_spine_and_cover",
    {
      title: "KDP Spine & Cover Wrap Calculator",
      description:
        "Calculate exact Amazon KDP paperback spine width, full-wrap cover PDF width and height (with 0.125\" bleed), safe area margins, barcode box coordinates, and spine text eligibility (>= 79 pages).",
      inputSchema: {
        pages: z.number().int().min(1).describe("Interior page count (odd counts print rounded up to even on KDP)."),
        trim: z
          .string()
          .default("6x9")
          .describe(`KDP paperback trim size in inches (default "6x9"). Supported: ${TRIM_LIST}.`),
        paper: PAPER_ENUM.default("white").describe(
          "KDP paper/ink stock: white (B&W), cream (B&W), color_standard (72-600 pp), or color_premium.",
        ),
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ pages, trim, paper }) => {
      try {
        return jsonResult(calculateSpineAndCover({ pages, trim, paper }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    "kdp_margins_and_gutter",
    {
      title: "KDP Margins & Inside Gutter Calculator",
      description:
        "Return Amazon KDP's required inside gutter margin by page count band (24-828 pages), minimum outside/top/bottom margins (with or without bleed), comfortable book typesetting margins, and bleed-adjusted interior PDF page size.",
      inputSchema: {
        pages: z.number().int().min(1).describe("Interior page count (24-828)."),
        bleed: z.boolean().default(false).describe("True if images or color elements extend to the page edge."),
        trim: z
          .string()
          .optional()
          .describe(`Optional trim size to compute exact interior PDF dimensions (e.g. "6x9", "5.5x8.5").`),
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ pages, bleed, trim }) => {
      try {
        return jsonResult(calculateMarginsAndGutter({ pages, bleed, trim }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    "kdp_royalty_and_print_cost",
    {
      title: "KDP Print Cost & Royalty Calculator",
      description:
        "Calculate Amazon KDP paperback printing cost, minimum list price, 60% / 50% direct Amazon royalty, and 40% Expanded Distribution royalty across US, UK, EU, CA, and AU marketplaces.",
      inputSchema: {
        pages: z.number().int().min(1).describe("Interior page count."),
        listPrice: z.number().positive().describe("Paperback list price in the selected marketplace's currency."),
        paper: PAPER_ENUM.default("white").describe("Paper/ink stock: white, cream, color_standard, or color_premium."),
        trim: z.string().default("6x9").describe(`Trim size (determines regular vs large print cost; default "6x9").`),
        marketplace: MARKETPLACE_ENUM.default("US").describe("Amazon marketplace: US, UK, EU, CA, or AU."),
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ pages, listPrice, paper, trim, marketplace }) => {
      try {
        return jsonResult(calculateRoyaltyAndPrintCost({ pages, listPrice, paper, trim, marketplace }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    "kdp_preflight_check",
    {
      title: "KDP Preflight Spec Validator",
      description:
        "Validate Amazon KDP paperback specs (trim size, 24-828 page count, odd-to-even rounding, bleed dimensions, full-wrap cover size, spine text >= 79 pages, margins, embedded fonts, 300 DPI, 650 MB limit) and flag KDP rejection traps.",
      inputSchema: {
        pages: z.number().int().describe("Manuscript page count."),
        trim: z.string().default("6x9").describe("Target KDP trim size (e.g. 6x9, 5x8, 5.5x8.5, 8.5x11)."),
        paper: PAPER_ENUM.default("white").describe("Paper/ink stock: white, cream, color_standard, or color_premium."),
        bleed: z.boolean().default(false).describe("Whether interior pages include full bleed."),
        coverWidthIn: z.number().positive().optional().describe("Actual full-wrap cover PDF width in inches."),
        coverHeightIn: z.number().positive().optional().describe("Actual full-wrap cover PDF height in inches."),
        hasSpineText: z.boolean().optional().describe("Whether the cover places text on the spine."),
        insideMarginIn: z.number().nonnegative().optional().describe("Actual interior inside (gutter) margin in inches."),
        outsideMarginIn: z.number().nonnegative().optional().describe("Actual interior outside margin in inches."),
        topMarginIn: z.number().nonnegative().optional().describe("Actual interior top margin in inches."),
        bottomMarginIn: z.number().nonnegative().optional().describe("Actual interior bottom margin in inches."),
        fontsEmbedded: z.boolean().optional().describe("Whether all PDF fonts are embedded."),
        imageDpi: z.number().positive().optional().describe("Minimum artwork resolution in DPI."),
        fileSizeMb: z.number().positive().optional().describe("PDF file size in MB."),
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (args) => {
      try {
        return jsonResult(runPreflightCheck(args));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    "kdp_typst_template",
    {
      title: "KDP Typst Book & Cover Template Generator",
      description:
        "Return ready-to-compile Typst book.typ (interior) and cover.typ (full-wrap paperback cover) source code pre-configured for the requested KDP trim size, page count, gutter, bleed, and paper type.",
      inputSchema: {
        title: z.string().default("Untitled Book").describe("Book title."),
        author: z.string().default("Author Name").describe("Author name."),
        subtitle: z.string().optional().describe("Optional subtitle."),
        trim: z.string().default("6x9").describe("KDP trim size (e.g. 6x9, 5x8, 5.5x8.5, 8.5x11)."),
        pages: z.number().int().min(24).max(828).default(200).describe("Target printed page count for gutter and spine sizing."),
        paper: PAPER_ENUM.default("cream").describe("Paper stock: white, cream, color_standard, or color_premium."),
        bleed: z.boolean().default(false).describe("Whether interior pages include 0.125\" bleed."),
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (args) => {
      try {
        const result = generateTypstTemplate({ ...args, includeExternalChapter: false });
        return jsonResult({
          trim: result.trim,
          paper: result.paper,
          pages: result.pages,
          printedPages: result.printedPages,
          bleed: result.bleed,
          specs: result.specs,
          bookTyp: result.bookTyp,
          coverTyp: result.coverTyp,
        });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    "makethisabook_plans_and_formats",
    {
      title: "MakeThisABook Formats, Free Preview & Pricing",
      description:
        "Return exact MakeThisABook export formats (KDP print PDF, full-wrap cover PDF, hardcover wrap, EPUB 3, Word DOCX), trim sizes, free outline & first-chapter preview ($0, no signup), and live pricing starting at $19/book at https://makethisabook.com.",
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async () => jsonResult(getMakeThisABookPlansAndFormats()),
  );

  return server;
}
