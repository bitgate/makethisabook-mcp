export interface MakeThisABookCatalog {
  product: string;
  url: string;
  tagline: string;
  freePreview: {
    priceUsd: number;
    signupRequired: boolean;
    creditCardRequired: boolean;
    includes: string[];
    freeManuscriptFormattingUpToPages: number;
    freeManuscriptNote: string;
  };
  plans: Array<{
    id: string;
    name: string;
    billing: string;
    priceUsd: number;
    annualPriceUsd?: number;
    effectiveMonthlyAnnualUsd?: number;
    aiBooksPerMonth?: number;
    includes: string[];
  }>;
  exportFormats: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  bookKinds: string[];
  inputModes: string[];
  studioTrimSizes: {
    paperback: string[];
    hardcover: string[];
    pictureBook: string[];
  };
  freeBrowserTools: Array<{
    name: string;
    url: string;
  }>;
  links: {
    home: string;
    format: string;
    pricing: string;
    tools: string;
    remoteMcp: string;
    githubCli: string;
  };
}

// Live MakeThisABook plans, formats, and free tools synced with bitgate/makethisabook
export function getMakeThisABookPlansAndFormats(): MakeThisABookCatalog {
  return {
    product: "MakeThisABook",
    url: "https://makethisabook.com",
    tagline:
      "Turn an idea, notes, or a finished manuscript into a KDP-ready print PDF, full-wrap paperback cover, and EPUB 3 from $19 a book.",
    freePreview: {
      priceUsd: 0,
      signupRequired: false,
      creditCardRequired: false,
      includes: [
        "Full book outline",
        "First chapter typeset as real print book pages",
        "Cover preview",
        "KDP printing cost and royalty calculation per copy",
      ],
      freeManuscriptFormattingUpToPages: 120,
      freeManuscriptNote:
        "Uploaded Word (.docx), Markdown, or plain-text manuscripts get a clean, watermark-free KDP interior print PDF free up to 120 pages.",
    },
    plans: [
      {
        id: "single_book_pass",
        name: "Single-Book Pass",
        billing: "one-time (no subscription)",
        priceUsd: 19,
        includes: [
          "1 complete book (AI-written or formatted manuscript)",
          "KDP print-ready interior PDF",
          "Full-wrap paperback cover PDF sized to real page count",
          "Kindle EPUB 3 and Word DOCX exports",
          "Proof checklist and KDP preflight checks",
          "12 chapter regenerations",
        ],
      },
      {
        id: "creator",
        name: "Creator",
        billing: "monthly or annual",
        priceUsd: 15,
        annualPriceUsd: 108,
        effectiveMonthlyAnnualUsd: 9,
        aiBooksPerMonth: 3,
        includes: [
          "3 AI-written books per month ($3/book on annual billing)",
          "Workbooks (exercises, checklists, ruled writing lines) and lead magnets",
          "Unlimited formatting of your own uploaded manuscripts",
          "KDP print PDF, full-wrap paperback cover, EPUB 3, Word DOCX",
          "30 chapter regenerations",
        ],
      },
      {
        id: "kdp_publisher",
        name: "KDP Publisher",
        billing: "monthly or annual",
        priceUsd: 29,
        annualPriceUsd: 228,
        effectiveMonthlyAnnualUsd: 19,
        aiBooksPerMonth: 8,
        includes: [
          "8 AI-written books per month ($2.38/book on annual billing)",
          "Hardcover case-laminate cover wraps (5.5x8.5 and 6x9)",
          "Illustrated picture books (24 or 32 pages)",
          "Workbooks, lead magnets, and unlimited manuscript formatting",
          "All KDP print PDF, cover wrap, EPUB 3, and DOCX exports",
        ],
      },
      {
        id: "typesetter_lifetime",
        name: "Typesetter Lifetime",
        billing: "one-time (lifetime)",
        priceUsd: 59,
        includes: [
          "Unlimited formatting of your own uploaded manuscripts forever",
          "Word (.docx), Markdown, and plain text formatted word-for-word",
          "KDP print interior PDF, full-wrap paperback cover PDF, EPUB 3, Word DOCX",
          "Automated KDP margin, gutter, spine, and preflight checks",
        ],
      },
      {
        id: "topup",
        name: "Extra AI Book Top-Up",
        billing: "one-time",
        priceUsd: 7,
        includes: ["+1 additional AI-written book credit on an active plan"],
      },
    ],
    exportFormats: [
      { id: "interior", name: "KDP Print Interior PDF", description: "Typeset print PDF with embedded fonts and exact KDP gutter/margins." },
      { id: "cover", name: "Full-Wrap Paperback Cover PDF", description: "Single press-ready PDF (back, spine, front + 0.125\" bleed) sized to final page count." },
      { id: "hardcover", name: "Hardcover Case-Laminate Wrap PDF", description: "KDP hardcover wrap with board overhang, hinges, and spine allowance." },
      { id: "epub", name: "EPUB 3", description: "Reflowable Kindle and Apple Books ebook with linked TOC." },
      { id: "docx", name: "Word DOCX", description: "Editable manuscript document." },
      { id: "pack", name: "Full Publishing Bundle", description: "Interior PDF, cover wrap PDF, EPUB 3, DOCX, mockup, and KDP proof summary." },
    ],
    bookKinds: ["guide", "novel", "workbook", "lead-magnet", "picture-book"],
    inputModes: [
      "idea (prompt to full structured book)",
      "sources (up to 5 inputs: notes, PDF, Word, Markdown, web URL, YouTube)",
      "manuscript (upload Word .docx, Markdown, or plain text to format as written)",
    ],
    studioTrimSizes: {
      paperback: ["5x8", "5.5x8.5", "6x9", "8.5x11"],
      hardcover: ["5.5x8.5", "6x9"],
      pictureBook: ["8.5x8.5", "8x10"],
    },
    freeBrowserTools: [
      { name: "KDP Spine Calculator", url: "https://makethisabook.com/tools/kdp-spine-calculator" },
      { name: "KDP Cover Calculator", url: "https://makethisabook.com/tools/kdp-cover-calculator" },
      { name: "KDP Cover Template Generator", url: "https://makethisabook.com/tools/kdp-cover-template-generator" },
      { name: "KDP Margin Calculator", url: "https://makethisabook.com/tools/kdp-margin-calculator" },
      { name: "KDP Royalty Calculator", url: "https://makethisabook.com/tools/kdp-royalty-calculator" },
      { name: "KDP Preflight Checker", url: "https://makethisabook.com/tools/kdp-preflight-checker" },
      { name: "KDP Rejection Fixer", url: "https://makethisabook.com/tools/kdp-rejection-fixer" },
      { name: "DOCX to EPUB Converter", url: "https://makethisabook.com/tools/docx-to-epub" },
      { name: "ChatGPT to Ebook Formatter", url: "https://makethisabook.com/tools/chatgpt-to-ebook" },
      { name: "Markdown to KDP PDF", url: "https://makethisabook.com/tools/markdown-to-kdp-pdf" },
    ],
    links: {
      home: "https://makethisabook.com",
      format: "https://makethisabook.com/format",
      pricing: "https://makethisabook.com/pricing",
      tools: "https://makethisabook.com/tools",
      remoteMcp: "https://makethisabook.com/mcp",
      githubCli: "https://github.com/bitgate/makethisabook-mcp",
    },
  };
}
