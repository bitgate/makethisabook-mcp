import { describe, expect, it } from "vitest";
import { getMakeThisABookPlansAndFormats } from "../src/catalog.js";
import {
  KdpValidationError,
  calculateMarginsAndGutter,
  calculateRoyaltyAndPrintCost,
  calculateSpineAndCover,
  runPreflightCheck,
} from "../src/kdp.js";
import { generateTypstTemplate } from "../src/templates.js";

describe("kdp_spine_and_cover", () => {
  it("calculates exact 240-page 6x9 cream spine and full-wrap cover", () => {
    const res = calculateSpineAndCover({ pages: 240, trim: "6x9", paper: "cream" });
    expect(res.printedPages).toBe(240);
    expect(res.spineWidthIn).toBe(0.6);
    expect(res.coverWidthIn).toBe(12.85);
    expect(res.coverHeightIn).toBe(9.25);
    expect(res.bleedIn).toBe(0.125);
    expect(res.spineTextEligible).toBe(true);
    expect(res.safeArea.spineTextUsableWidthIn).toBe(0.475);
    expect(res.barcodeBox.widthIn).toBe(2);
    expect(res.barcodeBox.heightIn).toBe(1.2);
    expect(res.barcodeBox.xIn).toBe(3.875);
    expect(res.barcodeBox.yIn).toBe(7.675);
  });

  it("matches official KDP white, standard color, and premium color paper factors", () => {
    const white = calculateSpineAndCover({ pages: 300, trim: "6x9", paper: "white" });
    expect(white.spineWidthIn).toBe(0.6756);
    expect(white.coverWidthIn).toBe(12.9256);

    const stdColor = calculateSpineAndCover({ pages: 100, trim: "6x9", paper: "color_standard" });
    expect(stdColor.spineWidthIn).toBe(0.2252);

    const premColor = calculateSpineAndCover({ pages: 100, trim: "6x9", paper: "color_premium" });
    expect(premColor.spineWidthIn).toBe(0.2347);
  });

  it("enforces spine text 79-page threshold and rounds odd pages up to even", () => {
    const p78 = calculateSpineAndCover({ pages: 78, trim: "6x9", paper: "cream" });
    expect(p78.printedPages).toBe(78);
    expect(p78.spineTextEligible).toBe(false);
    expect(p78.safeArea.spineTextUsableWidthIn).toBe(0);

    const p79 = calculateSpineAndCover({ pages: 79, trim: "6x9", paper: "cream" });
    expect(p79.printedPages).toBe(80);
    expect(p79.spineTextEligible).toBe(true);
    expect(p79.spineWidthIn).toBe(0.2);
    expect(p79.warnings.some((w) => w.includes("Odd page count"))).toBe(true);
  });

  it("rejects out-of-range page counts and unsupported trim/paper combos", () => {
    expect(() => calculateSpineAndCover({ pages: 23, trim: "6x9", paper: "white" })).toThrow(KdpValidationError);
    expect(() => calculateSpineAndCover({ pages: 830, trim: "6x9", paper: "white" })).toThrow(KdpValidationError);
    expect(() => calculateSpineAndCover({ pages: 60, trim: "6x9", paper: "color_standard" })).toThrow(
      KdpValidationError,
    );
    expect(() => calculateSpineAndCover({ pages: 100, trim: "8.27x11.69", paper: "color_standard" })).toThrow(
      KdpValidationError,
    );
  });
});

describe("kdp_margins_and_gutter", () => {
  it("matches all five KDP gutter bands and bleed outside margins", () => {
    expect(calculateMarginsAndGutter({ pages: 100 }).kdpMinimum.insideGutterIn).toBe(0.375);
    expect(calculateMarginsAndGutter({ pages: 150 }).kdpMinimum.insideGutterIn).toBe(0.375);
    expect(calculateMarginsAndGutter({ pages: 151 }).kdpMinimum.insideGutterIn).toBe(0.5);
    expect(calculateMarginsAndGutter({ pages: 300 }).kdpMinimum.insideGutterIn).toBe(0.5);
    expect(calculateMarginsAndGutter({ pages: 301 }).kdpMinimum.insideGutterIn).toBe(0.625);
    expect(calculateMarginsAndGutter({ pages: 500 }).kdpMinimum.insideGutterIn).toBe(0.625);
    expect(calculateMarginsAndGutter({ pages: 501 }).kdpMinimum.insideGutterIn).toBe(0.75);
    expect(calculateMarginsAndGutter({ pages: 700 }).kdpMinimum.insideGutterIn).toBe(0.75);
    expect(calculateMarginsAndGutter({ pages: 701 }).kdpMinimum.insideGutterIn).toBe(0.875);
    expect(calculateMarginsAndGutter({ pages: 828 }).kdpMinimum.insideGutterIn).toBe(0.875);

    const noBleed = calculateMarginsAndGutter({ pages: 240, bleed: false, trim: "6x9" });
    expect(noBleed.kdpMinimum.outsideIn).toBe(0.25);
    expect(noBleed.interiorPageSize?.widthIn).toBe(6);
    expect(noBleed.interiorPageSize?.heightIn).toBe(9);

    const withBleed = calculateMarginsAndGutter({ pages: 240, bleed: true, trim: "6x9" });
    expect(withBleed.kdpMinimum.outsideIn).toBe(0.375);
    expect(withBleed.interiorPageSize?.widthIn).toBe(6.125);
    expect(withBleed.interiorPageSize?.heightIn).toBe(9.25);
  });
});

describe("kdp_royalty_and_print_cost", () => {
  it("matches official KDP print cost and 60%/50%/40% royalty across US, UK, EU, CA, AU", () => {
    const us300 = calculateRoyaltyAndPrintCost({ pages: 300, listPrice: 14.99, paper: "white", trim: "6x9", marketplace: "US" });
    expect(us300.printCost).toBe(4.6);
    expect(us300.directRoyaltyRate).toBe(0.6);
    expect(us300.directRoyalty).toBe(4.39);
    expect(us300.expandedDistributionRoyalty).toBe(1.4);
    expect(us300.makeThisABookPassBreakEvenCopies).toBe(5);

    // US 50% vs 60% threshold at $9.99
    const usLow = calculateRoyaltyAndPrintCost({ pages: 100, listPrice: 9.98, paper: "white", trim: "6x9", marketplace: "US" });
    expect(usLow.printCost).toBe(2.3);
    expect(usLow.directRoyaltyRate).toBe(0.5);
    expect(usLow.directRoyalty).toBe(2.69);
    expect(usLow.minListPrice).toBe(4.6);

    const usHigh = calculateRoyaltyAndPrintCost({ pages: 100, listPrice: 9.99, paper: "white", trim: "6x9", marketplace: "US" });
    expect(usHigh.directRoyaltyRate).toBe(0.6);
    expect(usHigh.directRoyalty).toBe(3.69);

    // UK 300 pp regular black ink
    const uk = calculateRoyaltyAndPrintCost({ pages: 300, listPrice: 9.99, paper: "white", trim: "6x9", marketplace: "UK" });
    expect(uk.currency).toBe("GBP");
    expect(uk.printCost).toBe(3.85);
    expect(uk.directRoyalty).toBe(2.14);

    // EU 150 pp standard color regular trim (official KDP example: 0.75 + 150 * 0.024 = 4.35 EUR)
    const euStd = calculateRoyaltyAndPrintCost({ pages: 150, listPrice: 14.99, paper: "color_standard", trim: "6x9", marketplace: "EU" });
    expect(euStd.currency).toBe("EUR");
    expect(euStd.printCost).toBe(4.35);

    // CA 600 pp standard color regular trim (official KDP example: 1.26 + 600 * 0.037 = 23.46 CAD)
    const caStd = calculateRoyaltyAndPrintCost({ pages: 600, listPrice: 49.99, paper: "color_standard", trim: "6x9", marketplace: "CA" });
    expect(caStd.currency).toBe("CAD");
    expect(caStd.printCost).toBe(23.46);

    // AU 50 pp premium color large trim (official KDP example: 2.42 + 50 * 0.10 = 7.42 AUD)
    const auPrem = calculateRoyaltyAndPrintCost({ pages: 50, listPrice: 24.99, paper: "color_premium", trim: "8.5x11", marketplace: "AU" });
    expect(auPrem.currency).toBe("AUD");
    expect(auPrem.trimCategory).toBe("large");
    expect(auPrem.printCost).toBe(7.42);

    // AU flat black band ends at 108 pages
    const auFlat = calculateRoyaltyAndPrintCost({ pages: 108, listPrice: 14.99, paper: "white", trim: "6x9", marketplace: "AU" });
    expect(auFlat.printCost).toBe(4.74);
    const au110 = calculateRoyaltyAndPrintCost({ pages: 110, listPrice: 14.99, paper: "white", trim: "6x9", marketplace: "AU" });
    expect(au110.printCost).toBe(4.84);

    // AU standard color is not offered by KDP
    expect(() =>
      calculateRoyaltyAndPrintCost({ pages: 120, listPrice: 24.99, paper: "color_standard", trim: "6x9", marketplace: "AU" }),
    ).toThrow(KdpValidationError);
  });
});

describe("kdp_preflight_check", () => {
  it("passes valid book and cover dimensions", () => {
    const res = runPreflightCheck({
      pages: 240,
      trim: "6x9",
      paper: "cream",
      bleed: false,
      coverWidthIn: 12.85,
      coverHeightIn: 9.25,
      hasSpineText: true,
      insideMarginIn: 0.75,
      outsideMarginIn: 0.625,
      fontsEmbedded: true,
      imageDpi: 300,
      fileSizeMb: 12,
    });
    expect(res.passed).toBe(true);
    expect(res.errors).toHaveLength(0);
  });

  it("catches KDP rejection traps", () => {
    const res = runPreflightCheck({
      pages: 60,
      trim: "6x9",
      paper: "white",
      bleed: true,
      coverWidthIn: 13.0,
      coverHeightIn: 9.25,
      hasSpineText: true,
      insideMarginIn: 0.25,
      outsideMarginIn: 0.25,
      fontsEmbedded: false,
      imageDpi: 150,
      fileSizeMb: 700,
    });
    expect(res.passed).toBe(false);
    const failedIds = res.checks.filter((c) => c.status === "fail").map((c) => c.id);
    expect(failedIds).toContain("cover_dimensions");
    expect(failedIds).toContain("spine_text");
    expect(failedIds).toContain("inside_margin");
    expect(failedIds).toContain("outside_margin");
    expect(failedIds).toContain("fonts_embedded");
    expect(failedIds).toContain("image_dpi");
    expect(failedIds).toContain("file_size");
  });

  it("flags out-of-range page counts without throwing", () => {
    const tooShort = runPreflightCheck({ pages: 18, trim: "6x9", paper: "white" });
    expect(tooShort.passed).toBe(false);
    expect(tooShort.errors[0]).toContain("24-828");
  });
});

describe("kdp_typst_template & makethisabook_plans_and_formats", () => {
  it("generates ready-to-compile Typst sources with escaped strings and exact dimensions", () => {
    const tpl = generateTypstTemplate({
      title: 'The "Builder" Handbook',
      author: "Jane Doe",
      trim: "6x9",
      pages: 240,
      paper: "cream",
      bleed: false,
    });
    expect(tpl.bookTyp).toContain('width: 6in');
    expect(tpl.bookTyp).toContain('height: 9in');
    expect(tpl.bookTyp).toContain('The \\"Builder\\" Handbook');
    expect(tpl.coverTyp).toContain("spine-w = 0.6in");
    expect(tpl.coverTyp).toContain("total-w = 12.85in");
    expect(tpl.coverTyp).toContain("#rotate(90deg");

    const shortTpl = generateTypstTemplate({ pages: 60, trim: "6x9", paper: "white" });
    expect(shortTpl.coverTyp).not.toContain("#rotate(90deg");
    expect(shortTpl.coverTyp).toContain("Spine left intentionally blank");
  });

  it("returns exact synchronized MakeThisABook pricing and formats", () => {
    const catalog = getMakeThisABookPlansAndFormats();
    expect(catalog.url).toBe("https://makethisabook.com");
    expect(catalog.freePreview.priceUsd).toBe(0);
    expect(catalog.freePreview.signupRequired).toBe(false);
    expect(catalog.plans.find((p) => p.id === "single_book_pass")?.priceUsd).toBe(19);
    expect(catalog.plans.find((p) => p.id === "creator")?.priceUsd).toBe(15);
    expect(catalog.plans.find((p) => p.id === "kdp_publisher")?.priceUsd).toBe(29);
    expect(catalog.plans.find((p) => p.id === "typesetter_lifetime")?.priceUsd).toBe(59);
    expect(catalog.freeBrowserTools.length).toBe(10);
  });
});
