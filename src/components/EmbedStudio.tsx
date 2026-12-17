import { useMemo, useState } from "react";
import { DEFAULT_CONFIG, normalizeColor, serializeConfig, type MethodId, type WidgetConfig } from "../lib/config";
import { useCopy } from "../lib/hooks";
import { IconCheck, IconCode, IconCopy } from "./parts";

const SWATCHES = ["#FF813F", "#FFDD00", "#F43F5E", "#8B5CF6", "#0EA5E9", "#10B981", "#1F2937"];

type Mode = "floating" | "inline" | "popup" | "iframe";
const MODES: { id: Mode; title: string; desc: string }[] = [
  { id: "floating", title: "Floating button", desc: "A coffee button pinned to every page. Opens a popup." },
  { id: "popup", title: "Your own button", desc: "Attach the popup to any button or link you already have." },
  { id: "inline", title: "Inline widget", desc: "Render the full card inside your page; auto-resizes." },
  { id: "iframe", title: "Plain iframe", desc: "No JavaScript needed — works in any CMS or Notion." },
];

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function normalizeHost(h: string) {
  let v = h.trim().replace(/index\.html.*$/, "").replace(/[?#].*$/, "");
  if (!v) return "";
  if (!v.endsWith("/")) v += "/";
  return v;
}

export default function EmbedStudio({
  config,
  onChange,
}: {
  config: WidgetConfig;
  onChange: (c: WidgetConfig) => void;
}) {
  const [tab, setTab] = useState<"customize" | "embed">("customize");
  const [mode, setMode] = useState<Mode>("floating");
  const [label, setLabel] = useState("Buy me a coffee");
  const [position, setPosition] = useState<"right" | "left">("right");
  const [host, setHost] = useState(() =>
    typeof window === "undefined" ? "" : normalizeHost(window.location.origin + window.location.pathname),
  );
  const { copied, copy } = useCopy();

  const set = <K extends keyof WidgetConfig>(k: K, v: WidgetConfig[K]) => onChange({ ...config, [k]: v });
  const toggleMethod = (m: MethodId) => {
    const has = config.methods.includes(m);
    if (has && config.methods.length === 1) return;
    const next = has ? config.methods.filter((x) => x !== m) : [...config.methods, m];
    set("methods", (["tng", "crypto"] as MethodId[]).filter((x) => next.includes(x)));
  };

  const code = useMemo(() => {
    const h = normalizeHost(host) || "https://YOUR-DOMAIN.com/coffee/";
    const ser = serializeConfig(config);
    const dataAttrs = Object.entries(ser).map(([k, v]) => `  data-${k}="${esc(v)}"`);
    const join = (extra: string[]) => [...extra, ...dataAttrs].join("\n");

    if (mode === "floating") {
      const extra = [`  src="${h}embed.js"`];
      if (label !== "Buy me a coffee") extra.push(`  data-label="${esc(label)}"`);
      if (position !== "right") extra.push(`  data-position="${position}"`);
      return `<!-- Buy Me a Coffee · floating button -->\n<script\n${join(extra)}\n  async></script>`;
    }
    if (mode === "popup") {
      return `<!-- 1. Any element with data-bmc-open opens the popup -->\n<button data-bmc-open>☕ Support me</button>\n\n<!-- 2. Load once, anywhere on the page -->\n<script\n${join([
        `  src="${h}embed.js"`,
        `  data-mode="popup"`,
      ])}\n  async></script>\n\n<!-- Or from JavaScript: window.BuyMeCoffee.open() -->`;
    }
    if (mode === "inline") {
      return `<!-- Container (optional — the widget mounts right before the script if omitted) -->\n<div id="coffee"></div>\n\n<script\n${join([
        `  src="${h}embed.js"`,
        `  data-mode="inline"`,
        `  data-target="#coffee"`,
      ])}\n  async></script>`;
    }
    const q = new URLSearchParams({ embed: "1", ...ser }).toString();
    return `<iframe\n  src="${h}?${esc(q)}"\n  title="Buy me a coffee"\n  width="100%"\n  height="780"\n  style="border:0;max-width:468px;display:block;margin:auto"\n  allow="clipboard-write"\n  loading="lazy"></iframe>`;
  }, [config, mode, label, position, host]);

  return (
    <section className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white/80 shadow-xl shadow-stone-900/5 backdrop-blur">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-stone-200/80 bg-stone-50/70 p-2">
        {(
          [
            ["customize", "Customize", "🎨"],
            ["embed", "Get embed code", "</>"],
          ] as const
        ).map(([id, text, ic]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
              tab === id ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200" : "text-stone-500 hover:text-stone-800"
            }`}
          >
            <span className="font-mono text-xs">{ic}</span> {text}
          </button>
        ))}
      </div>

      {tab === "customize" ? (
        <div className="bmc-fade-up space-y-5 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Display name">
              <input className={inputCls} value={config.name} maxLength={40} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="Price per coffee (RM)">
              <input
                className={inputCls}
                type="number"
                min={1}
                step="0.5"
                value={config.price}
                onChange={(e) => set("price", Math.max(0.5, parseFloat(e.target.value) || DEFAULT_CONFIG.price))}
              />
            </Field>
          </div>
          <Field label="Tagline">
            <textarea className={`${inputCls} resize-none`} rows={2} maxLength={140} value={config.tagline} onChange={(e) => set("tagline", e.target.value)} />
          </Field>

          <Field label="Accent colour">
            <div className="flex flex-wrap items-center gap-2">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  aria-label={c}
                  onClick={() => set("color", c)}
                  className="relative h-9 w-9 rounded-full transition hover:scale-110 active:scale-95"
                  style={{ background: c, boxShadow: config.color.toLowerCase() === c.toLowerCase() ? `0 0 0 3px #fff, 0 0 0 5px ${c}` : "inset 0 0 0 1px rgba(0,0,0,.08)" }}
                />
              ))}
              <label className="relative ml-1 flex h-9 cursor-pointer items-center gap-2 rounded-full border border-stone-200 bg-white px-3 text-xs font-bold text-stone-600 transition hover:border-stone-400">
                <input
                  type="color"
                  value={normalizeColor(config.color)}
                  onChange={(e) => set("color", e.target.value)}
                  className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                />
                {config.color.toUpperCase()}
              </label>
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Theme">
              <Segmented
                value={config.theme}
                onChange={(v) => set("theme", v)}
                options={[
                  ["light", "☀️ Light"],
                  ["dark", "🌙 Dark"],
                  ["auto", "Auto"],
                ]}
              />
            </Field>
            <Field label="Payment methods">
              <div className="flex gap-2">
                {(
                  [
                    ["tng", "Touch 'n Go"],
                    ["crypto", "Crypto"],
                  ] as const
                ).map(([m, t]) => {
                  const on = config.methods.includes(m);
                  return (
                    <button
                      key={m}
                      onClick={() => toggleMethod(m)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                        on ? "border-stone-900 bg-stone-900 text-white" : "border-stone-200 bg-white text-stone-500 hover:border-stone-400"
                      }`}
                    >
                      {on && <IconCheck className="h-3.5 w-3.5" />} {t}
                    </button>
                  );
                })}
              </div>
            </Field>
          </div>

          <Field label="Notification email (optional)" hint="After paying, supporters can email you their note + reference code.">
            <input
              className={inputCls}
              type="email"
              placeholder="you@example.com"
              value={config.notify}
              onChange={(e) => set("notify", e.target.value)}
            />
          </Field>

          <button
            onClick={() => setTab("embed")}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 py-3.5 text-sm font-bold text-white transition hover:bg-stone-800 active:scale-[0.99]"
          >
            <IconCode className="h-4 w-4" /> Get embed code
          </button>
        </div>
      ) : (
        <div className="bmc-fade-up space-y-5 p-5 sm:p-6">
          <div className="grid gap-2 sm:grid-cols-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`rounded-2xl border-2 p-3.5 text-left transition ${
                  mode === m.id ? "border-stone-900 bg-stone-900/[0.03]" : "border-stone-200 hover:border-stone-300"
                }`}
              >
                <p className="text-sm font-bold text-stone-900">{m.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-stone-500">{m.desc}</p>
              </button>
            ))}
          </div>

          {mode === "floating" && (
            <div className="bmc-fade-up grid gap-4 sm:grid-cols-2">
              <Field label="Button text">
                <input className={inputCls} value={label} maxLength={30} onChange={(e) => setLabel(e.target.value)} />
              </Field>
              <Field label="Position">
                <Segmented
                  value={position}
                  onChange={setPosition}
                  options={[
                    ["right", "Bottom right"],
                    ["left", "Bottom left"],
                  ]}
                />
              </Field>
            </div>
          )}

          <Field label="Where you'll host this app" hint="Deploy the built dist/ folder (index.html + embed.js) anywhere, then paste its URL here.">
            <input className={`${inputCls} font-mono text-xs`} value={host} onChange={(e) => setHost(e.target.value)} placeholder="https://yourdomain.com/coffee/" />
          </Field>

          <div className="overflow-hidden rounded-2xl bg-[#1b1410] ring-1 ring-black/10">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-2 font-mono text-[11px] text-white/40">index.html</span>
              </div>
              <button
                onClick={() => copy(code, "code")}
                className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20 active:scale-95"
              >
                {copied === "code" ? <IconCheck className="h-3.5 w-3.5 text-emerald-400" /> : <IconCopy className="h-3.5 w-3.5" />}
                {copied === "code" ? "Copied!" : "Copy code"}
              </button>
            </div>
            <pre className="max-h-[340px] overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-amber-100/90">
              <code>{code}</code>
            </pre>
          </div>

          <ul className="space-y-1.5 text-xs leading-relaxed text-stone-500">
            <li>
              <b className="text-stone-700">React / Next.js:</b> add the script in a <code className="rounded bg-stone-100 px-1">useEffect</code>, or use the iframe snippet as-is in JSX (<code className="rounded bg-stone-100 px-1">allow</code>, <code className="rounded bg-stone-100 px-1">loading</code> are valid props).
            </li>
            <li>
              <b className="text-stone-700">WordPress / Webflow / Notion:</b> paste the iframe or script into a “Custom HTML” / “Embed” block.
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}

const inputCls =
  "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-4 focus:ring-stone-900/5";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-stone-500">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-stone-400">{hint}</span>}
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: readonly (readonly [T, string])[];
}) {
  return (
    <div className="flex rounded-xl bg-stone-100 p-1">
      {options.map(([v, t]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`flex-1 rounded-lg px-2 py-2 text-xs font-bold transition ${
            value === v ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
