/* -------------------------------------------------------------------------- */
/*  Wallets & payment configuration                                            */
/* -------------------------------------------------------------------------- */

export const TNG_LINK = "https://payment.tngdigital.com.my/sc/bDLnwcE2yX";

export type NetworkId = "sol" | "eth" | "btc" | "bsc" | "trx";

export interface TokenDef {
  id: string;
  symbol: string;
  label: string;
  /** coingecko id used for the live MYR price */
  cg: string;
  /** decimals on-chain */
  decimals: number;
  /** decimals shown to the user */
  display: number;
  native: boolean;
}

export interface NetworkDef {
  id: NetworkId;
  name: string;
  standard: string;
  color: string;
  glyph: string;
  address: string;
  tokens: TokenDef[];
  explorer: (addr: string) => string;
}

const usdt = (standard: string): TokenDef => ({
  id: "usdt",
  symbol: "USDT",
  label: `USDT · ${standard}`,
  cg: "tether",
  decimals: 6,
  display: 2,
  native: false,
});

export const NETWORKS: NetworkDef[] = [
  {
    id: "sol",
    name: "Solana",
    standard: "Solana mainnet",
    color: "#9945FF",
    glyph: "S",
    address: "EsWSz4tVC2dC8LLQSuekRZ2uvTCdg7BoWWiJT8AfRxT4",
    tokens: [
      { id: "native", symbol: "SOL", label: "SOL", cg: "solana", decimals: 9, display: 4, native: true },
      usdt("SPL"),
    ],
    explorer: (a) => `https://solscan.io/account/${a}`,
  },
  {
    id: "eth",
    name: "Ethereum",
    standard: "Ethereum mainnet (ERC-20)",
    color: "#627EEA",
    glyph: "Ξ",
    address: "0x433fBb204Def9E4378Bd1D2251dE204246628eB6",
    tokens: [
      { id: "native", symbol: "ETH", label: "ETH", cg: "ethereum", decimals: 18, display: 6, native: true },
      usdt("ERC-20"),
    ],
    explorer: (a) => `https://etherscan.io/address/${a}`,
  },
  {
    id: "btc",
    name: "Bitcoin",
    standard: "Bitcoin (native SegWit)",
    color: "#F7931A",
    glyph: "₿",
    address: "bc1qvmt4lz59mtqp9hw6sgugkkxmlmresfnafpq0xs",
    tokens: [
      { id: "native", symbol: "BTC", label: "BTC", cg: "bitcoin", decimals: 8, display: 8, native: true },
    ],
    explorer: (a) => `https://mempool.space/address/${a}`,
  },
  {
    id: "bsc",
    name: "BNB Chain",
    standard: "BNB Smart Chain (BEP-20)",
    color: "#F0B90B",
    glyph: "B",
    address: "0x433fBb204Def9E4378Bd1D2251dE204246628eB6",
    tokens: [
      { id: "native", symbol: "BNB", label: "BNB", cg: "binancecoin", decimals: 18, display: 5, native: true },
      usdt("BEP-20"),
    ],
    explorer: (a) => `https://bscscan.com/address/${a}`,
  },
  {
    id: "trx",
    name: "Tron",
    standard: "Tron (TRC-20)",
    color: "#EB0029",
    glyph: "T",
    address: "TEVhuvRyuqRoQoxeY1GjN14Eio9FdEb9Ze",
    tokens: [
      { id: "native", symbol: "TRX", label: "TRX", cg: "tron", decimals: 6, display: 2, native: true },
      usdt("TRC-20"),
    ],
    explorer: (a) => `https://tronscan.org/#/address/${a}`,
  },
];

/** Rough MYR fallbacks, only used if the live price API is unreachable. */
export const FALLBACK_MYR: Record<string, number> = {
  bitcoin: 400000,
  ethereum: 12000,
  solana: 650,
  binancecoin: 3000,
  tron: 1.2,
  tether: 4.3,
};

/** "0.00123" -> integer base units as string, without float errors. */
export function toBaseUnits(amount: string, decimals: number): string {
  const [i, f = ""] = amount.split(".");
  const frac = (f + "0".repeat(decimals)).slice(0, decimals);
  return (BigInt(i || "0") * 10n ** BigInt(decimals) + BigInt(frac || "0")).toString();
}

/** Wallet-readable payment URI (BIP-21 / EIP-681 / Solana Pay). `null` => plain address only. */
export function paymentUri(net: NetworkDef, token: TokenDef, amount: string): string | null {
  if (!token.native) return null;
  switch (net.id) {
    case "btc":
      return `bitcoin:${net.address}?amount=${amount}`;
    case "sol":
      return `solana:${net.address}?amount=${amount}`;
    case "eth":
      return `ethereum:${net.address}@1?value=${toBaseUnits(amount, 18)}`;
    case "bsc":
      return `ethereum:${net.address}@56?value=${toBaseUnits(amount, 18)}`;
    default:
      return null;
  }
}

/* -------------------------------------------------------------------------- */
/*  Widget config (shared by the standalone page, iframe & embed.js)           */
/* -------------------------------------------------------------------------- */

export type MethodId = "tng" | "crypto";

export interface WidgetConfig {
  name: string;
  tagline: string;
  color: string;
  theme: "light" | "dark" | "auto";
  price: number;
  methods: MethodId[];
  notify: string;
}

export const DEFAULT_CONFIG: WidgetConfig = {
  name: "Coffee Fund",
  tagline: "Fuel my late-night building sessions with a warm cup ☕",
  color: "#FF813F",
  theme: "light",
  price: 5,
  methods: ["tng", "crypto"],
  notify: "",
};

export const PARAM_KEYS = ["name", "tagline", "color", "theme", "price", "methods", "notify"] as const;

export function normalizeColor(c: string | null | undefined, fallback = DEFAULT_CONFIG.color): string {
  if (!c) return fallback;
  const v = c.startsWith("#") ? c : `#${c}`;
  return /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
}

export function parseConfig(search: string): WidgetConfig {
  const p = new URLSearchParams(search);
  const methodsRaw = (p.get("methods") || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is MethodId => s === "tng" || s === "crypto");
  const price = parseFloat(p.get("price") || "");
  const theme = p.get("theme");
  return {
    name: p.get("name")?.slice(0, 40) || DEFAULT_CONFIG.name,
    tagline: p.get("tagline")?.slice(0, 140) || DEFAULT_CONFIG.tagline,
    color: normalizeColor(p.get("color")),
    theme: theme === "dark" || theme === "auto" || theme === "light" ? theme : DEFAULT_CONFIG.theme,
    price: price > 0 && price < 100000 ? price : DEFAULT_CONFIG.price,
    methods: methodsRaw.length ? methodsRaw : DEFAULT_CONFIG.methods,
    notify: p.get("notify") || "",
  };
}

/** Serialize config -> flat string map, omitting defaults to keep URLs short. */
export function serializeConfig(c: WidgetConfig): Record<string, string> {
  const out: Record<string, string> = {};
  if (c.name !== DEFAULT_CONFIG.name) out.name = c.name;
  if (c.tagline !== DEFAULT_CONFIG.tagline) out.tagline = c.tagline;
  if (c.color.toLowerCase() !== DEFAULT_CONFIG.color.toLowerCase()) out.color = c.color.replace("#", "");
  if (c.theme !== DEFAULT_CONFIG.theme) out.theme = c.theme;
  if (c.price !== DEFAULT_CONFIG.price) out.price = String(c.price);
  if (c.methods.join() !== DEFAULT_CONFIG.methods.join()) out.methods = c.methods.join(",");
  if (c.notify) out.notify = c.notify;
  return out;
}

/** Readable text colour for a given background. */
export function inkFor(hex: string): string {
  const h = normalizeColor(hex).slice(1);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.66 ? "#1c1410" : "#ffffff";
}

export function shortAddr(a: string, head = 8, tail = 8) {
  return a.length <= head + tail + 1 ? a : `${a.slice(0, head)}…${a.slice(-tail)}`;
}

export function formatMYR(n: number) {
  return `RM ${n.toLocaleString("en-MY", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}
