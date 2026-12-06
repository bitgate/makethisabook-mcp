export type PaperType = "white" | "cream" | "color_standard" | "color_premium";
export type Marketplace = "US" | "UK" | "EU" | "CA" | "AU";

export interface KdpTrimSpec {
  id: KdpTrimId;
  widthIn: number;
  heightIn: number;
  maxPages: Record<PaperType, number>;
}

const UP_TO_8X10: Record<PaperType, number> = {
  white: 828,
  cream: 776,
  color_standard: 600,
  color_premium: 828,
};

const SQUARE_SMALL: Record<PaperType, number> = {
  white: 800,
  cream: 750,
  color_standard: 600,
  color_premium: 800,
};

const LARGE_TRIM: Record<PaperType, number> = {
  white: 590,
  cream: 550,
  color_standard: 600,
  color_premium: 590,
};

const A4_TRIM: Record<PaperType, number> = {
  white: 780,
  cream: 730,
  color_standard: 0,
  color_premium: 590,
};

export const KDP_TRIMS = {
  "5x8": { id: "5x8", widthIn: 5, heightIn: 8, maxPages: UP_TO_8X10 },
  "5.06x7.81": { id: "5.06x7.81", widthIn: 5.06, heightIn: 7.81, maxPages: UP_TO_8X10 },
  "5.25x8": { id: "5.25x8", widthIn: 5.25, heightIn: 8, maxPages: UP_TO_8X10 },
  "5.5x8.5": { id: "5.5x8.5", widthIn: 5.5, heightIn: 8.5, maxPages: UP_TO_8X10 },
  "6x9": { id: "6x9", widthIn: 6, heightIn: 9, maxPages: UP_TO_8X10 },
  "6.14x9.21": { id: "6.14x9.21", widthIn: 6.14, heightIn: 9.21, maxPages: UP_TO_8X10 },
  "6.69x9.61": { id: "6.69x9.61", widthIn: 6.69, heightIn: 9.61, maxPages: UP_TO_8X10 },
  "7x10": { id: "7x10", widthIn: 7, heightIn: 10, maxPages: UP_TO_8X10 },
  "7.44x9.69": { id: "7.44x9.69", widthIn: 7.44, heightIn: 9.69, maxPages: UP_TO_8X10 },
  "7.5x9.25": { id: "7.5x9.25", widthIn: 7.5, heightIn: 9.25, maxPages: UP_TO_8X10 },
  "8x10": { id: "8x10", widthIn: 8, heightIn: 10, maxPages: UP_TO_8X10 },
  "8.25x6": { id: "8.25x6", widthIn: 8.25, heightIn: 6, maxPages: SQUARE_SMALL },
  "8.25x8.25": { id: "8.25x8.25", widthIn: 8.25, heightIn: 8.25, maxPages: SQUARE_SMALL },
  "8.27x11.69": { id: "8.27x11.69", widthIn: 8.27, heightIn: 11.69, maxPages: A4_TRIM },
  "8.5x8.5": { id: "8.5x8.5", widthIn: 8.5, heightIn: 8.5, maxPages: LARGE_TRIM },
  "8.5x11": { id: "8.5x11", widthIn: 8.5, heightIn: 11, maxPages: LARGE_TRIM },
} as const;

export type KdpTrimId = keyof typeof KDP_TRIMS;

export const PAPER_TYPES: readonly PaperType[] = [
  "white",
  "cream",
  "color_standard",
  "color_premium",
];

export const MARKETPLACES: readonly Marketplace[] = ["US", "UK", "EU", "CA", "AU"];

export const BLEED_IN = 0.125;
export const COVER_SAFE_FROM_TRIM_IN = 0.125;
export const COVER_SAFE_FROM_EDGE_IN = 0.25;
export const SPINE_TEXT_CLEARANCE_IN = 0.0625;
export const SPINE_TEXT_MIN_PAGES = 79;
export const MIN_PAGES = 24;
export const STANDARD_COLOR_MIN_PAGES = 72;
export const MAX_PAGES_OVERALL = 828;
export const OUTSIDE_MARGIN_NO_BLEED_IN = 0.25;
export const OUTSIDE_MARGIN_BLEED_IN = 0.375;
export const HANGING_PUNCTUATION_IN = 0.1;
export const BARCODE_WIDTH_IN = 2.0;
export const BARCODE_HEIGHT_IN = 1.2;
export const BARCODE_MARGIN_IN = 0.25;
export const COVER_TOLERANCE_IN = 0.01;
export const MARGIN_TOLERANCE_IN = 0.01;
export const MAX_FILE_SIZE_MB = 650;
export const MIN_IMAGE_DPI = 300;
export const RECOMMENDED_MAX_DPI = 600;
export const MAKETHISABOOK_PASS_USD = 19;

export const PAPER_THICKNESS_IN: Record<PaperType, number> = {
  white: 0.002252,
  cream: 0.0025,
  color_standard: 0.002252,
  color_premium: 0.002347,
};

interface GutterBand {
  minPages: number;
  maxPages: number;
  gutterIn: number;
  label: string;
}

const GUTTER_BANDS: readonly GutterBand[] = [
  { minPages: 24, maxPages: 150, gutterIn: 0.375, label: "24-150 pages" },
  { minPages: 151, maxPages: 300, gutterIn: 0.5, label: "151-300 pages" },
  { minPages: 301, maxPages: 500, gutterIn: 0.625, label: "301-500 pages" },
  { minPages: 501, maxPages: 700, gutterIn: 0.75, label: "501-700 pages" },
  { minPages: 701, maxPages: 828, gutterIn: 0.875, label: "701-828 pages" },
];

interface FlatAndPerPageRate {
  flat: number;
  fixed: number;
  perPage: number;
}

interface PerPageOnlyRate {
  fixed: number;
  perPage: number;
}

interface MarketplaceSpec {
  code: Marketplace;
  storeName: string;
  currency: string;
  symbol: string;
  threshold60: number;
  maxListPrice: number;
  blackFlatUpToPages: number;
  black: { regular: FlatAndPerPageRate; large: FlatAndPerPageRate };
  colorStandard: { regular: PerPageOnlyRate; large: PerPageOnlyRate } | null;
  colorPremium: { regular: FlatAndPerPageRate; large: FlatAndPerPageRate };
}

// Official Amazon KDP paperback printing rates and 60%/50% royalty thresholds per marketplace
export const MARKETPLACE_SPECS: Record<Marketplace, MarketplaceSpec> = {
  US: {
    code: "US",
    storeName: "Amazon.com",
    currency: "USD",
    symbol: "$",
    threshold60: 9.99,
    maxListPrice: 250,
    blackFlatUpToPages: 110,
    black: {
      regular: { flat: 2.3, fixed: 1.0, perPage: 0.012 },
      large: { flat: 2.84, fixed: 1.0, perPage: 0.017 },
    },
    colorStandard: {
      regular: { fixed: 1.0, perPage: 0.0255 },
      large: { fixed: 1.0, perPage: 0.0402 },
    },
    colorPremium: {
      regular: { flat: 3.6, fixed: 1.0, perPage: 0.065 },
      large: { flat: 4.2, fixed: 1.0, perPage: 0.08 },
    },
  },
  UK: {
    code: "UK",
    storeName: "Amazon.co.uk",
    currency: "GBP",
    symbol: "£",
    threshold60: 7.99,
    maxListPrice: 250,
    blackFlatUpToPages: 110,
    black: {
      regular: { flat: 1.93, fixed: 0.85, perPage: 0.01 },
      large: { flat: 2.15, fixed: 0.85, perPage: 0.012 },
    },
    colorStandard: {
      regular: { fixed: 0.85, perPage: 0.02 },
      large: { fixed: 0.85, perPage: 0.027 },
    },
    colorPremium: {
      regular: { flat: 2.59, fixed: 0.85, perPage: 0.0435 },
      large: { flat: 3.24, fixed: 0.85, perPage: 0.0598 },
    },
  },
  EU: {
    code: "EU",
    storeName: "Amazon.de / .fr / .es / .it / .nl / .ie / .com.be",
    currency: "EUR",
    symbol: "€",
    threshold60: 9.99,
    maxListPrice: 250,
    blackFlatUpToPages: 110,
    black: {
      regular: { flat: 2.05, fixed: 0.75, perPage: 0.012 },
      large: { flat: 2.48, fixed: 0.75, perPage: 0.016 },
    },
    colorStandard: {
      regular: { fixed: 0.75, perPage: 0.024 },
      large: { fixed: 0.75, perPage: 0.035 },
    },
    colorPremium: {
      regular: { flat: 2.85, fixed: 0.75, perPage: 0.0525 },
      large: { flat: 3.61, fixed: 0.75, perPage: 0.0715 },
    },
  },
  CA: {
    code: "CA",
    storeName: "Amazon.ca",
    currency: "CAD",
    symbol: "C$",
    threshold60: 13.99,
    maxListPrice: 350,
    blackFlatUpToPages: 110,
    black: {
      regular: { flat: 2.99, fixed: 1.26, perPage: 0.016 },
      large: { flat: 3.53, fixed: 1.26, perPage: 0.021 },
    },
    colorStandard: {
      regular: { fixed: 1.26, perPage: 0.037 },
      large: { fixed: 1.26, perPage: 0.052 },
    },
    colorPremium: {
      regular: { flat: 4.66, fixed: 1.26, perPage: 0.085 },
      large: { flat: 5.26, fixed: 1.26, perPage: 0.1 },
    },
  },
  AU: {
    code: "AU",
    storeName: "Amazon.com.au",
    currency: "AUD",
    symbol: "A$",
    threshold60: 13.99,
    maxListPrice: 350,
    blackFlatUpToPages: 108,
    black: {
      regular: { flat: 4.74, fixed: 2.42, perPage: 0.022 },
      large: { flat: 5.28, fixed: 2.42, perPage: 0.027 },
    },
    colorStandard: null,
    colorPremium: {
      regular: { flat: 5.82, fixed: 2.42, perPage: 0.085 },
      large: { flat: 6.42, fixed: 2.42, perPage: 0.1 },
    },
  },
};

export class KdpValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "KdpValidationError";
  }
}

export function inchesToMm(inches: number): number {
  return round2(inches * 25.4);
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round4(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

function ceilCents(value: number): number {
  // Snap micro floating-point noise before rounding up to the next cent
  const scaled = Math.round(value * 1_000_000) / 10_000;
  return Math.ceil(scaled) / 100;
}

export function normalizeTrim(raw: string): KdpTrimId {
  const cleaned = raw.trim().toLowerCase().replace(/["'\s]|in$/g, "");
  if (cleaned in KDP_TRIMS) {
    return cleaned as KdpTrimId;
  }
  const supported = Object.keys(KDP_TRIMS).join(", ");
  throw new KdpValidationError(`Unsupported KDP trim "${raw}". Supported trims: ${supported}.`);
}

export function normalizePaper(raw: string): PaperType {
  const cleaned = raw.trim().toLowerCase().replace(/-/g, "_");
  if ((PAPER_TYPES as readonly string[]).includes(cleaned)) {
    return cleaned as PaperType;
  }
  throw new KdpValidationError(`Unsupported paper type "${raw}". Use one of: ${PAPER_TYPES.join(", ")}.`);
}

export function normalizeMarketplace(raw: string): Marketplace {
  const cleaned = raw.trim().toUpperCase();
  if ((MARKETPLACES as readonly string[]).includes(cleaned)) {
    return cleaned as Marketplace;
  }
  throw new KdpValidationError(`Unsupported marketplace "${raw}". Use one of: ${MARKETPLACES.join(", ")}.`);
}

export function isLargeTrim(trim: KdpTrimId): boolean {
  const spec = KDP_TRIMS[trim];
  return spec.widthIn > 6.12 || spec.heightIn > 9;
}

// KDP prints two-sided leaves, so odd manuscripts round up to the next even page count
export function toPrintedPages(pages: number): number {
  const whole = Math.ceil(pages);
  return whole + (whole % 2);
}

export function minPagesForPaper(paper: PaperType): number {
  return paper === "color_standard" ? STANDARD_COLOR_MIN_PAGES : MIN_PAGES;
}

export function maxPagesForTrimPaper(trim: KdpTrimId, paper: PaperType): number {
  return KDP_TRIMS[trim].maxPages[paper];
}

function assertPositiveInt(value: number, name: string): void {
  if (!Number.isFinite(value) || !Number.isInteger(value) || value <= 0) {
    throw new KdpValidationError(`${name} must be a positive whole number.`);
  }
}

function assertPagesInRange(pages: number, trim: KdpTrimId, paper: PaperType): number {
  assertPositiveInt(pages, "pages");
  const max = maxPagesForTrimPaper(trim, paper);
  if (max === 0) {
    throw new KdpValidationError(`Amazon KDP does not offer ${paper} printing for trim ${trim}.`);
  }
  const min = minPagesForPaper(paper);
  const printed = toPrintedPages(pages);
  if (pages < min || printed > max) {
    throw new KdpValidationError(
      `Page count ${pages} (prints as ${printed}) is outside Amazon KDP's allowed range of ${min}-${max} pages for ${trim} on ${paper} paper.`,
    );
  }
  return printed;
}

export interface SpineAndCoverInput {
  pages: number;
  trim?: string;
  paper?: string;
}

export interface SpineAndCoverResult {
  trim: KdpTrimId;
  trimWidthIn: number;
  trimHeightIn: number;
  paper: PaperType;
  inputPages: number;
  printedPages: number;
  paperThicknessIn: number;
  paperThicknessMm: number;
  spineWidthIn: number;
  spineWidthMm: number;
  bleedIn: number;
  bleedMm: number;
  coverWidthIn: number;
  coverWidthMm: number;
  coverHeightIn: number;
  coverHeightMm: number;
  safeArea: {
    marginFromTrimIn: number;
    marginFromTrimMm: number;
    marginFromOuterEdgeIn: number;
    marginFromOuterEdgeMm: number;
    spineClearanceEachSideIn: number;
    spineClearanceEachSideMm: number;
    spineTextUsableWidthIn: number;
    spineTextUsableWidthMm: number;
  };
  spineTextEligible: boolean;
  spineTextMinPages: number;
  barcodeBox: {
    widthIn: number;
    heightIn: number;
    widthMm: number;
    heightMm: number;
    marginFromSpineIn: number;
    marginFromBottomTrimIn: number;
    xIn: number;
    yIn: number;
  };
  layoutXIn: {
    bleedLeft: number;
    backCoverStart: number;
    spineStart: number;
    spineCenter: number;
    spineEnd: number;
    frontCoverEnd: number;
    totalWidth: number;
  };
  warnings: string[];
}

export function calculateSpineAndCover(input: SpineAndCoverInput): SpineAndCoverResult {
  const trim = normalizeTrim(input.trim ?? "6x9");
  const paper = normalizePaper(input.paper ?? "white");
  const printed = assertPagesInRange(input.pages, trim, paper);
  const spec = KDP_TRIMS[trim];

  const thicknessIn = PAPER_THICKNESS_IN[paper];
  const spineWidthIn = round4(printed * thicknessIn);
  const coverWidthIn = round4(BLEED_IN * 2 + spec.widthIn * 2 + spineWidthIn);
  const coverHeightIn = round4(spec.heightIn + BLEED_IN * 2);

  // KDP requires at least 79 pages (80 printed pages) for spine text
  const spineTextEligible = input.pages >= SPINE_TEXT_MIN_PAGES;
  const spineTextUsableWidthIn = spineTextEligible
    ? round4(Math.max(0, spineWidthIn - SPINE_TEXT_CLEARANCE_IN * 2))
    : 0;

  const backCoverStart = BLEED_IN;
  const spineStart = round4(BLEED_IN + spec.widthIn);
  const spineCenter = round4(spineStart + spineWidthIn / 2);
  const spineEnd = round4(spineStart + spineWidthIn);
  const frontCoverEnd = round4(spineEnd + spec.widthIn);

  const barcodeXIn = round4(spineStart - BARCODE_MARGIN_IN - BARCODE_WIDTH_IN);
  const barcodeYIn = round4(BLEED_IN + spec.heightIn - BARCODE_MARGIN_IN - BARCODE_HEIGHT_IN);

  const warnings: string[] = [];
  if (input.pages % 2 === 1) {
    warnings.push(
      `Odd page count (${input.pages}) prints as ${printed} pages on KDP with a blank last page; spine width uses ${printed} pages.`,
    );
  }
  if (!spineTextEligible) {
    warnings.push(
      `Books under ${SPINE_TEXT_MIN_PAGES} pages cannot include spine text on KDP; leave the spine blank to avoid rejection.`,
    );
  } else if (spineTextUsableWidthIn < 0.2) {
    warnings.push(
      `Spine is legally eligible for text (${spineWidthIn}" wide), but usable text width after 0.0625" clearance on each side is only ${spineTextUsableWidthIn}"; consider omitting spine text or using a small clean font.`,
    );
  }

  return {
    trim,
    trimWidthIn: spec.widthIn,
    trimHeightIn: spec.heightIn,
    paper,
    inputPages: input.pages,
    printedPages: printed,
    paperThicknessIn: thicknessIn,
    paperThicknessMm: round4(thicknessIn * 25.4),
    spineWidthIn,
    spineWidthMm: inchesToMm(spineWidthIn),
    bleedIn: BLEED_IN,
    bleedMm: inchesToMm(BLEED_IN),
    coverWidthIn,
    coverWidthMm: inchesToMm(coverWidthIn),
    coverHeightIn,
    coverHeightMm: inchesToMm(coverHeightIn),
    safeArea: {
      marginFromTrimIn: COVER_SAFE_FROM_TRIM_IN,
      marginFromTrimMm: inchesToMm(COVER_SAFE_FROM_TRIM_IN),
      marginFromOuterEdgeIn: COVER_SAFE_FROM_EDGE_IN,
      marginFromOuterEdgeMm: inchesToMm(COVER_SAFE_FROM_EDGE_IN),
      spineClearanceEachSideIn: SPINE_TEXT_CLEARANCE_IN,
      spineClearanceEachSideMm: inchesToMm(SPINE_TEXT_CLEARANCE_IN),
      spineTextUsableWidthIn,
      spineTextUsableWidthMm: inchesToMm(spineTextUsableWidthIn),
    },
    spineTextEligible,
    spineTextMinPages: SPINE_TEXT_MIN_PAGES,
    barcodeBox: {
      widthIn: BARCODE_WIDTH_IN,
      heightIn: BARCODE_HEIGHT_IN,
      widthMm: inchesToMm(BARCODE_WIDTH_IN),
      heightMm: inchesToMm(BARCODE_HEIGHT_IN),
      marginFromSpineIn: BARCODE_MARGIN_IN,
      marginFromBottomTrimIn: BARCODE_MARGIN_IN,
      xIn: barcodeXIn,
      yIn: barcodeYIn,
    },
    layoutXIn: {
      bleedLeft: 0,
      backCoverStart,
      spineStart,
      spineCenter,
      spineEnd,
      frontCoverEnd,
      totalWidth: coverWidthIn,
    },
    warnings,
  };
}

export interface MarginsAndGutterInput {
  pages: number;
  bleed?: boolean;
  trim?: string;
}

export interface MarginsAndGutterResult {
  inputPages: number;
  printedPages: number;
  gutterBand: string;
  bleed: boolean;
  kdpMinimum: {
    insideGutterIn: number;
    insideGutterMm: number;
    outsideIn: number;
    outsideMm: number;
    topIn: number;
    topMm: number;
    bottomIn: number;
    bottomMm: number;
  };
  recommended: {
    insideGutterIn: number;
    insideGutterMm: number;
    outsideIn: number;
    outsideMm: number;
    topIn: number;
    topMm: number;
    bottomIn: number;
    bottomMm: number;
  };
  interiorPageSize?: {
    trim: KdpTrimId;
    widthIn: number;
    heightIn: number;
    widthMm: number;
    heightMm: number;
    bleedAdded: boolean;
  };
}

export function getGutterBand(printedPages: number): GutterBand {
  for (const band of GUTTER_BANDS) {
    if (printedPages <= band.maxPages) {
      return band;
    }
  }
  return GUTTER_BANDS[GUTTER_BANDS.length - 1]!;
}

export function calculateMarginsAndGutter(input: MarginsAndGutterInput): MarginsAndGutterResult {
  assertPositiveInt(input.pages, "pages");
  const printed = toPrintedPages(input.pages);
  if (input.pages < MIN_PAGES || printed > MAX_PAGES_OVERALL) {
    throw new KdpValidationError(
      `Page count ${input.pages} (prints as ${printed}) must be between ${MIN_PAGES} and ${MAX_PAGES_OVERALL} pages for KDP paperback margins.`,
    );
  }

  const bleed = Boolean(input.bleed);
  const band = getGutterBand(printed);
  const outsideMinIn = bleed ? OUTSIDE_MARGIN_BLEED_IN : OUTSIDE_MARGIN_NO_BLEED_IN;

  // Give typeset prose comfortable breathing room and clear hanging punctuation
  const recInsideIn = round4(Math.max(0.75, band.gutterIn + HANGING_PUNCTUATION_IN + 0.125));
  const recOutsideIn = round4(Math.max(0.625, outsideMinIn + 0.25));
  const recTopIn = round4(Math.max(0.75, outsideMinIn + 0.375));
  const recBottomIn = round4(Math.max(0.75, outsideMinIn + 0.375));

  const result: MarginsAndGutterResult = {
    inputPages: input.pages,
    printedPages: printed,
    gutterBand: band.label,
    bleed,
    kdpMinimum: {
      insideGutterIn: band.gutterIn,
      insideGutterMm: inchesToMm(band.gutterIn),
      outsideIn: outsideMinIn,
      outsideMm: inchesToMm(outsideMinIn),
      topIn: outsideMinIn,
      topMm: inchesToMm(outsideMinIn),
      bottomIn: outsideMinIn,
      bottomMm: inchesToMm(outsideMinIn),
    },
    recommended: {
      insideGutterIn: recInsideIn,
      insideGutterMm: inchesToMm(recInsideIn),
      outsideIn: recOutsideIn,
      outsideMm: inchesToMm(recOutsideIn),
      topIn: recTopIn,
      topMm: inchesToMm(recTopIn),
      bottomIn: recBottomIn,
      bottomMm: inchesToMm(recBottomIn),
    },
  };

  if (input.trim) {
    const trim = normalizeTrim(input.trim);
    const spec = KDP_TRIMS[trim];
    const widthIn = round4(spec.widthIn + (bleed ? BLEED_IN : 0));
    const heightIn = round4(spec.heightIn + (bleed ? BLEED_IN * 2 : 0));
    result.interiorPageSize = {
      trim,
      widthIn,
      heightIn,
      widthMm: inchesToMm(widthIn),
      heightMm: inchesToMm(heightIn),
      bleedAdded: bleed,
    };
  }

  return result;
}

export interface RoyaltyInput {
  pages: number;
  listPrice: number;
  paper?: string;
  trim?: string;
  marketplace?: string;
}

export interface RoyaltyResult {
  marketplace: Marketplace;
  storeName: string;
  currency: string;
  currencySymbol: string;
  trim: KdpTrimId;
  trimCategory: "regular" | "large";
  paper: PaperType;
  inputPages: number;
  printedPages: number;
  listPrice: number;
  printCost: number;
  minListPrice: number;
  minListPrice60Pct: number;
  minListPriceExpanded40Pct: number;
  maxListPrice: number;
  listPriceValid: boolean;
  directRoyaltyRate: 0.6 | 0.5;
  directThreshold60Pct: number;
  directRoyalty: number;
  royalty60Pct: number;
  expandedDistributionRate: 0.4;
  expandedDistributionRoyalty: number;
  makeThisABookPassBreakEvenCopies: number | null;
  warnings: string[];
}

export function computePrintCost(
  printedPages: number,
  paper: PaperType,
  trim: KdpTrimId,
  marketplace: Marketplace,
): number {
  const m = MARKETPLACE_SPECS[marketplace];
  const sizeKey = isLargeTrim(trim) ? "large" : "regular";

  if (paper === "white" || paper === "cream") {
    const rate = m.black[sizeKey];
    if (printedPages <= m.blackFlatUpToPages) return rate.flat;
    return round2(rate.fixed + printedPages * rate.perPage);
  }

  if (paper === "color_standard") {
    if (!m.colorStandard) {
      throw new KdpValidationError(
        `Amazon KDP does not offer standard color paperback printing on ${m.storeName} (${marketplace}).`,
      );
    }
    const rate = m.colorStandard[sizeKey];
    return round2(rate.fixed + printedPages * rate.perPage);
  }

  const rate = m.colorPremium[sizeKey];
  if (printedPages <= 40) return rate.flat;
  return round2(rate.fixed + printedPages * rate.perPage);
}

export function calculateRoyaltyAndPrintCost(input: RoyaltyInput): RoyaltyResult {
  const trim = normalizeTrim(input.trim ?? "6x9");
  const paper = normalizePaper(input.paper ?? "white");
  const marketplace = normalizeMarketplace(input.marketplace ?? "US");
  const printed = assertPagesInRange(input.pages, trim, paper);

  if (!Number.isFinite(input.listPrice) || input.listPrice <= 0) {
    throw new KdpValidationError("listPrice must be a positive number.");
  }

  const m = MARKETPLACE_SPECS[marketplace];
  const listPrice = round2(input.listPrice);
  const printCost = computePrintCost(printed, paper, trim, marketplace);

  // KDP requires list price to cover printing at the tier's royalty rate (50% below threshold, 60% at/above)
  const at50 = ceilCents(printCost / 0.5);
  const minListPrice60Pct = Math.max(m.threshold60, ceilCents(printCost / 0.6));
  const minListPrice = at50 < m.threshold60 ? at50 : minListPrice60Pct;
  const minListPriceExpanded40Pct = ceilCents(printCost / 0.4);

  const directRoyaltyRate: 0.6 | 0.5 = listPrice >= m.threshold60 ? 0.6 : 0.5;
  const directRoyalty = round2(Math.max(0, listPrice * directRoyaltyRate - printCost));
  const royalty60Pct = round2(Math.max(0, listPrice * 0.6 - printCost));
  const expandedDistributionRoyalty = round2(Math.max(0, listPrice * 0.4 - printCost));
  const listPriceValid = listPrice >= minListPrice && listPrice <= m.maxListPrice;

  const warnings: string[] = [];
  if (listPrice < minListPrice) {
    warnings.push(
      `List price ${m.symbol}${listPrice.toFixed(2)} is below KDP's minimum list price of ${m.symbol}${minListPrice.toFixed(2)} for this book.`,
    );
  }
  if (listPrice > m.maxListPrice) {
    warnings.push(
      `List price ${m.symbol}${listPrice.toFixed(2)} exceeds KDP's maximum paperback list price of ${m.symbol}${m.maxListPrice} on ${m.storeName}.`,
    );
  }
  if (directRoyaltyRate === 0.5 && listPrice >= m.threshold60 - 1.5) {
    const royaltyAtThreshold = round2(Math.max(0, m.threshold60 * 0.6 - printCost));
    warnings.push(
      `At ${m.symbol}${listPrice.toFixed(2)} KDP pays 50% (${m.symbol}${directRoyalty.toFixed(2)}); raising to ${m.symbol}${m.threshold60.toFixed(2)} unlocks 60% (${m.symbol}${royaltyAtThreshold.toFixed(2)} per sale).`,
    );
  }
  if (listPrice >= minListPrice && listPrice < minListPriceExpanded40Pct) {
    warnings.push(
      `List price ${m.symbol}${listPrice.toFixed(2)} earns $0 on Expanded Distribution (40% tier needs at least ${m.symbol}${minListPriceExpanded40Pct.toFixed(2)}).`,
    );
  }

  const makeThisABookPassBreakEvenCopies =
    marketplace === "US" && directRoyalty > 0 ? Math.ceil(MAKETHISABOOK_PASS_USD / directRoyalty) : null;

  return {
    marketplace,
    storeName: m.storeName,
    currency: m.currency,
    currencySymbol: m.symbol,
    trim,
    trimCategory: isLargeTrim(trim) ? "large" : "regular",
    paper,
    inputPages: input.pages,
    printedPages: printed,
    listPrice,
    printCost,
    minListPrice,
    minListPrice60Pct,
    minListPriceExpanded40Pct,
    maxListPrice: m.maxListPrice,
    listPriceValid,
    directRoyaltyRate,
    directThreshold60Pct: m.threshold60,
    directRoyalty,
    royalty60Pct,
    expandedDistributionRate: 0.4,
    expandedDistributionRoyalty,
    makeThisABookPassBreakEvenCopies,
    warnings,
  };
}

export interface PreflightInput {
  pages: number;
  trim?: string;
  paper?: string;
  bleed?: boolean;
  coverWidthIn?: number;
  coverHeightIn?: number;
  hasSpineText?: boolean;
  insideMarginIn?: number;
  outsideMarginIn?: number;
  topMarginIn?: number;
  bottomMarginIn?: number;
  fontsEmbedded?: boolean;
  imageDpi?: number;
  fileSizeMb?: number;
}

export interface PreflightCheckItem {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface PreflightResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  checks: PreflightCheckItem[];
  expectedCover: {
    spineWidthIn: number;
    coverWidthIn: number;
    coverHeightIn: number;
    spineTextEligible: boolean;
  } | null;
  requiredMargins: {
    insideGutterIn: number;
    outsideMinIn: number;
    interiorPageWidthIn: number;
    interiorPageHeightIn: number;
  } | null;
  makeThisABookUrl: string;
}

export function runPreflightCheck(input: PreflightInput): PreflightResult {
  const checks: PreflightCheckItem[] = [];
  const bleed = Boolean(input.bleed);
  const rawTrim = input.trim ?? "6x9";
  const rawPaper = input.paper ?? "white";

  let trim: KdpTrimId | null = null;
  try {
    trim = normalizeTrim(rawTrim);
    const spec = KDP_TRIMS[trim];
    checks.push({
      id: "trim",
      label: "Trim size",
      status: "pass",
      detail: `${spec.widthIn}" x ${spec.heightIn}" is a supported KDP paperback trim.`,
    });
  } catch (err) {
    checks.push({
      id: "trim",
      label: "Trim size",
      status: "fail",
      detail: err instanceof Error ? err.message : `Unsupported trim "${rawTrim}".`,
    });
  }

  let paper: PaperType | null = null;
  try {
    paper = normalizePaper(rawPaper);
  } catch (err) {
    checks.push({
      id: "paper",
      label: "Paper type",
      status: "fail",
      detail: err instanceof Error ? err.message : `Unsupported paper "${rawPaper}".`,
    });
  }

  const validPageInt = Number.isFinite(input.pages) && Number.isInteger(input.pages) && input.pages > 0;
  const printed = validPageInt ? toPrintedPages(input.pages) : 0;

  let pagesOk = false;
  if (!validPageInt) {
    checks.push({
      id: "page_count",
      label: "Page count",
      status: "fail",
      detail: `Page count "${input.pages}" must be a positive whole number.`,
    });
  } else if (trim && paper) {
    const min = minPagesForPaper(paper);
    const max = maxPagesForTrimPaper(trim, paper);
    if (max === 0) {
      checks.push({
        id: "page_count",
        label: "Paper & trim compatibility",
        status: "fail",
        detail: `KDP does not support ${paper} paper on trim ${trim}.`,
      });
    } else if (input.pages < min || printed > max) {
      checks.push({
        id: "page_count",
        label: "Page count",
        status: "fail",
        detail: `${input.pages} pages (prints as ${printed}) is outside KDP's ${min}-${max} page limit for ${trim} on ${paper} paper.`,
      });
    } else {
      pagesOk = true;
      checks.push({
        id: "page_count",
        label: "Page count",
        status: "pass",
        detail: `${input.pages} pages (prints as ${printed}) fits within KDP's ${min}-${max} page limit for ${trim} on ${paper}.`,
      });
    }
  } else {
    const ok = input.pages >= MIN_PAGES && printed <= MAX_PAGES_OVERALL;
    pagesOk = ok;
    checks.push({
      id: "page_count",
      label: "Page count",
      status: ok ? "pass" : "fail",
      detail: ok
        ? `${input.pages} pages (prints as ${printed}) is within the general 24-828 paperback range.`
        : `${input.pages} pages is outside KDP's 24-828 paperback page range.`,
    });
  }

  if (validPageInt && input.pages % 2 === 1) {
    checks.push({
      id: "even_pages",
      label: "Even page count",
      status: "warn",
      detail: `Odd page count (${input.pages}) gets rounded up to ${printed} pages by KDP with a blank last page; size your cover spine for ${printed} pages.`,
    });
  }

  let expectedCover: PreflightResult["expectedCover"] = null;
  let requiredMargins: PreflightResult["requiredMargins"] = null;

  if (trim && pagesOk && paper) {
    const cover = calculateSpineAndCover({ pages: input.pages, trim, paper });
    expectedCover = {
      spineWidthIn: cover.spineWidthIn,
      coverWidthIn: cover.coverWidthIn,
      coverHeightIn: cover.coverHeightIn,
      spineTextEligible: cover.spineTextEligible,
    };

    const margins = calculateMarginsAndGutter({ pages: input.pages, bleed, trim });
    requiredMargins = {
      insideGutterIn: margins.kdpMinimum.insideGutterIn,
      outsideMinIn: margins.kdpMinimum.outsideIn,
      interiorPageWidthIn: margins.interiorPageSize!.widthIn,
      interiorPageHeightIn: margins.interiorPageSize!.heightIn,
    };

    checks.push({
      id: "interior_bleed",
      label: "Interior page dimensions",
      status: "pass",
      detail: bleed
        ? `Bleed enabled: export interior PDF at ${requiredMargins.interiorPageWidthIn}" x ${requiredMargins.interiorPageHeightIn}" (+0.125" width, +0.25" height) and keep text >= ${requiredMargins.outsideMinIn}" from outer edges.`
        : `No bleed: export interior PDF at exact trim ${requiredMargins.interiorPageWidthIn}" x ${requiredMargins.interiorPageHeightIn}" and keep text >= ${requiredMargins.outsideMinIn}" from outer edges.`,
    });

    // Check supplied cover dimensions if either width or height was passed
    if (input.coverWidthIn !== undefined || input.coverHeightIn !== undefined) {
      if (input.coverWidthIn === undefined || input.coverHeightIn === undefined) {
        checks.push({
          id: "cover_dimensions",
          label: "Cover wrap dimensions",
          status: "fail",
          detail: "Provide both coverWidthIn and coverHeightIn to validate full-wrap cover size.",
        });
      } else {
        const widthDiff = Math.abs(input.coverWidthIn - cover.coverWidthIn);
        const heightDiff = Math.abs(input.coverHeightIn - cover.coverHeightIn);
        const sizeOk = widthDiff <= COVER_TOLERANCE_IN && heightDiff <= COVER_TOLERANCE_IN;
        checks.push({
          id: "cover_dimensions",
          label: "Cover wrap dimensions",
          status: sizeOk ? "pass" : "fail",
          detail: sizeOk
            ? `Cover ${input.coverWidthIn}" x ${input.coverHeightIn}" matches required ${cover.coverWidthIn}" x ${cover.coverHeightIn}" (within +/-${COVER_TOLERANCE_IN}").`
            : `Cover ${input.coverWidthIn}" x ${input.coverHeightIn}" does not match KDP's required ${cover.coverWidthIn}" x ${cover.coverHeightIn}" (delta ${round4(widthDiff)}" W, ${round4(heightDiff)}" H). KDP will reject this cover.`,
        });
      }
    }

    if (input.hasSpineText !== undefined) {
      if (input.hasSpineText && !cover.spineTextEligible) {
        checks.push({
          id: "spine_text",
          label: "Spine text eligibility",
          status: "fail",
          detail: `Spine text requested on ${input.pages} pages; KDP requires at least ${SPINE_TEXT_MIN_PAGES} pages (80 printed) and rejects covers with spine text below that.`,
        });
      } else if (input.hasSpineText && cover.safeArea.spineTextUsableWidthIn < 0.2) {
        checks.push({
          id: "spine_text",
          label: "Spine text eligibility",
          status: "warn",
          detail: `Book clears the ${SPINE_TEXT_MIN_PAGES}-page floor, but usable spine width is only ${cover.safeArea.spineTextUsableWidthIn}" after 0.0625" clearance per side.`,
        });
      } else {
        checks.push({
          id: "spine_text",
          label: "Spine text eligibility",
          status: "pass",
          detail: input.hasSpineText
            ? `Spine text allowed (${cover.spineWidthIn}" spine, ${cover.safeArea.spineTextUsableWidthIn}" usable text width).`
            : "No spine text placed.",
        });
      }
    } else if (!cover.spineTextEligible) {
      checks.push({
        id: "spine_text",
        label: "Spine text rule",
        status: "warn",
        detail: `Book has ${input.pages} pages (< ${SPINE_TEXT_MIN_PAGES}): leave the cover spine completely blank so KDP does not reject it.`,
      });
    }

    if (input.insideMarginIn !== undefined) {
      const ok = input.insideMarginIn + MARGIN_TOLERANCE_IN >= requiredMargins.insideGutterIn;
      checks.push({
        id: "inside_margin",
        label: "Inside gutter margin",
        status: ok ? "pass" : "fail",
        detail: ok
          ? `Inside gutter ${input.insideMarginIn}" meets KDP's ${requiredMargins.insideGutterIn}" minimum for ${printed} pages.`
          : `Inside gutter ${input.insideMarginIn}" is below KDP's ${requiredMargins.insideGutterIn}" minimum for ${printed} pages.`,
      });
    }

    const outerMargins: Array<[string, number | undefined]> = [
      ["outside", input.outsideMarginIn],
      ["top", input.topMarginIn],
      ["bottom", input.bottomMarginIn],
    ];
    for (const [edge, value] of outerMargins) {
      if (value === undefined) continue;
      const ok = value + MARGIN_TOLERANCE_IN >= requiredMargins.outsideMinIn;
      checks.push({
        id: `${edge}_margin`,
        label: `${edge[0]!.toUpperCase()}${edge.slice(1)} margin`,
        status: ok ? "pass" : "fail",
        detail: ok
          ? `${edge} margin ${value}" meets KDP's ${requiredMargins.outsideMinIn}" minimum (${bleed ? "with bleed" : "no bleed"}).`
          : `${edge} margin ${value}" is below KDP's ${requiredMargins.outsideMinIn}" minimum (${bleed ? "with bleed" : "no bleed"}).`,
      });
    }
  }

  if (input.fontsEmbedded !== undefined) {
    checks.push({
      id: "fonts_embedded",
      label: "Embedded fonts",
      status: input.fontsEmbedded ? "pass" : "fail",
      detail: input.fontsEmbedded
        ? "All fonts are embedded."
        : "Unembedded fonts cause KDP print rejection or font substitution; embed all fonts on PDF export.",
    });
  }

  if (input.imageDpi !== undefined) {
    if (input.imageDpi < MIN_IMAGE_DPI) {
      checks.push({
        id: "image_dpi",
        label: "Image resolution",
        status: "fail",
        detail: `${input.imageDpi} DPI is below KDP's ${MIN_IMAGE_DPI} DPI minimum for print artwork.`,
      });
    } else if (input.imageDpi > RECOMMENDED_MAX_DPI) {
      checks.push({
        id: "image_dpi",
        label: "Image resolution",
        status: "warn",
        detail: `${input.imageDpi} DPI exceeds KDP's recommended ${RECOMMENDED_MAX_DPI} DPI ceiling and may slow processing or inflate PDF size.`,
      });
    } else {
      checks.push({
        id: "image_dpi",
        label: "Image resolution",
        status: "pass",
        detail: `${input.imageDpi} DPI meets KDP's ${MIN_IMAGE_DPI}-${RECOMMENDED_MAX_DPI} DPI print target.`,
      });
    }
  }

  if (input.fileSizeMb !== undefined) {
    const ok = input.fileSizeMb > 0 && input.fileSizeMb <= MAX_FILE_SIZE_MB;
    checks.push({
      id: "file_size",
      label: "PDF file size",
      status: ok ? "pass" : "fail",
      detail: ok
        ? `${input.fileSizeMb} MB is within KDP's ${MAX_FILE_SIZE_MB} MB upload cap.`
        : `${input.fileSizeMb} MB exceeds KDP's ${MAX_FILE_SIZE_MB} MB upload limit.`,
    });
  }

  const errors = checks.filter((c) => c.status === "fail").map((c) => `${c.label}: ${c.detail}`);
  const warnings = checks.filter((c) => c.status === "warn").map((c) => `${c.label}: ${c.detail}`);

  return {
    passed: errors.length === 0,
    errors,
    warnings,
    checks,
    expectedCover,
    requiredMargins,
    makeThisABookUrl: "https://makethisabook.com/tools/kdp-preflight-checker",
  };
}
