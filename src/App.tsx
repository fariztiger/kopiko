import { useEffect, useMemo, useState } from "react";
import EmbedStudio from "./components/EmbedStudio";
import Widget from "./components/Widget";
import { CoffeeCup, CoinBadge, IconCode, IconShield, IconWallet } from "./components/parts";
import { NETWORKS, parseConfig, type WidgetConfig } from "./lib/config";

/* ------------------------------------------------------------------ */
/*  Embed mode  (?embed=1)  — just the widget on a transparent canvas   */
/* ------------------------------------------------------------------ */
function EmbedView({ config, modal }: { config: WidgetConfig; modal: boolean }) {
  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);
  return (
    <div className="flex justify-center p-3">
      <Widget config={config} embedded modal={modal} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Landing page + live studio                                          */
/* ------------------------------------------------------------------ */
function Landing({ initial }: { initial: WidgetConfig }) {
  const [config, setConfig] = useState<WidgetConfig>(initial);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#fbf6f0] text-stone-900">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" aria-hidden>
        <div className="bmc-blob absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full blur-3xl" style={{ background: `${config.color}33` }} />
        <div className="bmc-blob absolute -right-40 top-40 h-[460px] w-[460px] rounded-full bg-sky-300/25 blur-3xl" style={{ animationDelay: "-5s" }} />
        <div className="bmc-blob absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-violet-300/20 blur-3xl" style={{ animationDelay: "-9s" }} />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{ backgroundImage: "radial-gradient(rgba(120,80,40,.18) 1px, transparent 1px)", backgroundSize: "26px 26px", maskImage: "linear-gradient(to bottom, black, transparent 70%)" }}
        />
      </div>

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg" style={{ background: config.color, boxShadow: `0 10px 24px -8px ${config.color}` }}>
            <CoffeeCup size={30} steam={false} cup="#fff" coffee="#3b1d0c" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">CoffeeDrop</span>
        </div>
        <a
          href="#studio"
          className="flex items-center gap-2 rounded-full border border-stone-300 bg-white/70 px-4 py-2 text-sm font-bold backdrop-blur transition hover:border-stone-900"
        >
          <IconCode className="h-4 w-4" /> Embed it
        </a>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl gap-10 px-5 pb-20 pt-4 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-14">
        {/* Left column */}
        <div className="space-y-10">
          <div className="bmc-fade-up space-y-6 pt-2 lg:pt-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-stone-600 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Embeddable · Crypto + Touch 'n Go
            </span>

            <h1 className="text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl">
              Let people buy you a coffee,{" "}
              <span className="relative inline-block">
                <span style={{ color: config.color }}>your way.</span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 10" fill="none" preserveAspectRatio="none">
                  <path d="M2 7c40-6 100-6 196-1" stroke={config.color} strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
                </svg>
              </span>
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-stone-600">
              A beautiful tip jar that pays straight into your wallets. Accept Solana, Ethereum, Bitcoin, BNB Chain, Tron and
              Touch 'n Go eWallet — then drop it into any website with a single line of code.
            </p>

            {/* Rails */}
            <div className="flex flex-wrap items-center gap-2">
              {NETWORKS.map((n) => (
                <span key={n.id} className="flex items-center gap-2 rounded-full border border-stone-200 bg-white/80 py-1.5 pl-1.5 pr-3.5 text-sm font-semibold backdrop-blur">
                  <CoinBadge color={n.color} glyph={n.glyph} size={24} /> {n.name}
                </span>
              ))}
              <span className="flex items-center gap-2 rounded-full border border-stone-200 bg-white/80 py-1.5 pl-1.5 pr-3.5 text-sm font-semibold backdrop-blur">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#005ABB] text-[8px] font-black tracking-tighter text-white">TnG</span>
                Touch 'n Go
              </span>
            </div>
          </div>

          {/* Feature cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              [<IconWallet key="a" className="h-5 w-5" />, "Straight to your wallet", "No custody, no platform fees. Money moves wallet-to-wallet."],
              [<IconCode key="b" className="h-5 w-5" />, "Embed anywhere", "Floating button, popup, inline card or plain iframe."],
              [<IconShield key="c" className="h-5 w-5" />, "Live fair pricing", "Crypto amounts follow real-time MYR rates."],
            ].map(([icon, t, d], i) => (
              <div key={i} className="bmc-fade-up rounded-2xl border border-stone-200/80 bg-white/70 p-4 backdrop-blur" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: config.color }}>
                  {icon}
                </span>
                <p className="text-sm font-bold">{t as string}</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-500">{d as string}</p>
              </div>
            ))}
          </div>

          {/* Studio */}
          <div id="studio" className="scroll-mt-6 space-y-3">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Make it yours, then embed it</h2>
              <p className="text-sm text-stone-500">Everything you change updates the live preview{" "}
                <span className="hidden lg:inline">on the right</span>
                <span className="lg:hidden">below</span>.
              </p>
            </div>
            <EmbedStudio config={config} onChange={setConfig} />
          </div>
        </div>

        {/* Right column: live widget */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="mb-3 flex items-center justify-between px-1 text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Live preview</span>
            <span className="flex items-center gap-1.5 normal-case tracking-normal">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Fully interactive
            </span>
          </div>
          <div className="flex justify-center">
            <Widget config={config} />
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-stone-200/70 py-6 text-center text-xs text-stone-500">
        Payments go directly to the wallets configured in <code className="rounded bg-stone-200/60 px-1">src/lib/config.ts</code>. Always double-check the network before sending.
      </footer>
    </div>
  );
}

export default function App() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const config = useMemo(() => parseConfig(window.location.search), []);

  if (params.get("embed") === "1") return <EmbedView config={config} modal={params.get("modal") === "1"} />;
  return <Landing initial={config} />;
}
