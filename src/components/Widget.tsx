import { useEffect, useMemo, useRef, useState } from "react";
import { formatMYR, inkFor, type MethodId, type WidgetConfig } from "../lib/config";
import { useSystemDark } from "../lib/hooks";
import CryptoPanel from "./CryptoPanel";
import TngPanel from "./TngPanel";
import {
  CoffeeCup,
  Confetti,
  IconArrow,
  IconBack,
  IconCheck,
  IconClose,
  IconShield,
  IconPhone,
  IconWallet,
} from "./parts";

type Step = "choose" | "pay" | "done";
const CUP_OPTIONS = [1, 3, 5];

function refCode() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "BMC-" + Array.from({ length: 6 }, () => a[Math.floor(Math.random() * a.length)]).join("");
}

export default function Widget({
  config,
  embedded = false,
  modal = false,
}: {
  config: WidgetConfig;
  embedded?: boolean;
  modal?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const systemDark = useSystemDark();
  const theme = config.theme === "auto" ? (systemDark ? "dark" : "light") : config.theme;

  const [step, setStep] = useState<Step>("choose");
  const [cups, setCups] = useState<number | "custom">(3);
  const [custom, setCustom] = useState("10");
  const [donor, setDonor] = useState("");
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState<MethodId>(config.methods[0]);
  const [ref, setRef] = useState("");
  const [paidAt, setPaidAt] = useState<Date | null>(null);

  const activeMethod = config.methods.includes(method) ? method : config.methods[0];
  const amount = cups === "custom" ? Math.max(0, parseFloat(custom) || 0) : cups * config.price;
  const validAmount = amount >= 1;

  /* Tell the parent page how tall we are (for inline embeds). */
  useEffect(() => {
    if (!embedded || !rootRef.current) return;
    const post = () =>
      window.parent?.postMessage(
        { source: "bmc", type: "resize", height: Math.ceil(document.documentElement.scrollHeight) },
        "*",
      );
    const ro = new ResizeObserver(post);
    ro.observe(rootRef.current);
    post();
    return () => ro.disconnect();
  }, [embedded]);

  const close = () => window.parent?.postMessage({ source: "bmc", type: "close" }, "*");

  const go = (s: Step) => {
    setStep(s);
    rootRef.current?.scrollIntoView({ block: "nearest" });
    if (embedded) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmPaid = () => {
    setRef(refCode());
    setPaidAt(new Date());
    go("done");
  };

  const reset = () => {
    setMessage("");
    go("choose");
  };

  const accent = config.color;
  const initial = (config.name.trim()[0] || "☕").toUpperCase();
  const stepIndex = step === "choose" ? 0 : step === "pay" ? 1 : 2;

  const cupsText =
    cups === "custom" ? "a coffee" : `${cups} coffee${cups > 1 ? "s" : ""}`;

  const mailto = useMemo(() => {
    if (!config.notify) return null;
    const subject = `☕ Coffee from ${donor || "a supporter"} (${ref})`;
    const body = `Hi ${config.name}!\n\nI just sent ${formatMYR(amount)} via ${
      activeMethod === "tng" ? "Touch 'n Go eWallet" : "crypto"
    }.\nReference: ${ref}\n\n${message ? `"${message}"\n\n` : ""}— ${donor || "Anonymous"}`;
    return `mailto:${config.notify}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [config.notify, config.name, donor, ref, amount, activeMethod, message]);

  return (
    <div
      ref={rootRef}
      data-theme={theme}
      className="bmc relative w-full max-w-[440px] overflow-hidden rounded-[28px] border border-line bg-surface text-ink"
      style={
        {
          "--bmc-accent": accent,
          "--bmc-accent-ink": inkFor(accent),
        } as React.CSSProperties
      }
    >
      {/* ------------------------------ Banner ------------------------------ */}
      <div
        className="relative h-[116px] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 55%, #3b1d0c))`,
          color: inkFor(accent),
        }}
      >
        <div className="bmc-blob absolute -left-10 -top-16 h-44 w-44 rounded-full bg-white/20 blur-2xl" />
        <div className="bmc-blob absolute -bottom-20 right-10 h-40 w-40 rounded-full bg-black/20 blur-2xl" style={{ animationDelay: "-6s" }} />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{ backgroundImage: "radial-gradient(currentColor 1px, transparent 1.4px)", backgroundSize: "14px 14px" }}
        />
        <CoffeeCup size={92} className="bmc-float absolute -bottom-3 right-5" />

        {/* Top controls */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          {step === "pay" ? (
            <button
              onClick={() => go("choose")}
              className="flex h-8 items-center gap-1 rounded-full bg-black/20 px-3 text-xs font-semibold backdrop-blur transition hover:bg-black/30"
            >
              <IconBack className="h-3.5 w-3.5" /> Back
            </button>
          ) : (
            <span className="flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Open for support
            </span>
          )}
          {modal && (
            <button
              onClick={close}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/20 backdrop-blur transition hover:bg-black/30"
            >
              <IconClose />
            </button>
          )}
        </div>
      </div>

      {/* Profile */}
      <div className="relative px-5">
        <div
          className="-mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-surface text-2xl font-black shadow-lg"
          style={{ background: accent, color: inkFor(accent) }}
        >
          {initial}
        </div>
        <div className="mt-2.5">
          <h2 className="text-xl font-extrabold leading-tight tracking-tight">Buy {config.name} a coffee</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{config.tagline}</p>
        </div>

        {/* Progress */}
        <div className="mt-4 flex gap-1.5" aria-label={`Step ${stepIndex + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1 flex-1 rounded-full transition-all duration-500"
              style={{ background: i <= stepIndex ? accent : "var(--bmc-line)" }}
            />
          ))}
        </div>
      </div>

      {/* ------------------------------ Content ----------------------------- */}
      <div className="relative px-5 pb-5 pt-5">
        {/* STEP 1 — choose */}
        {step === "choose" && (
          <div key="choose" className="bmc-fade-up space-y-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Choose your support</p>
              <div className="grid grid-cols-4 gap-2">
                {CUP_OPTIONS.map((n) => {
                  const active = cups === n;
                  return (
                    <button
                      key={n}
                      onClick={() => setCups(n)}
                      aria-pressed={active}
                      className="group relative flex flex-col items-center rounded-2xl border-2 px-1 pb-2.5 pt-3 transition active:scale-95"
                      style={{
                        borderColor: active ? accent : "var(--bmc-line)",
                        background: active ? `color-mix(in srgb, ${accent} 11%, var(--bmc-surface))` : "var(--bmc-surface)",
                      }}
                    >
                      <div className="flex h-8 items-end justify-center" style={{ color: accent }}>
                        {Array.from({ length: n === 1 ? 1 : n === 3 ? 2 : 3 }).map((_, i) => (
                          <CoffeeCup
                            key={i}
                            size={n === 1 ? 34 : 24}
                            steam={false}
                            cup={active ? accent : "var(--bmc-muted)"}
                            coffee="#3b1d0c"
                            className={`${i ? "-ml-1.5" : ""} transition group-hover:-translate-y-0.5`}
                          />
                        ))}
                      </div>
                      <span className="mt-1.5 text-sm font-extrabold">×{n}</span>
                      <span className="text-[11px] font-medium text-muted">{formatMYR(n * config.price)}</span>
                      {n === 3 && (
                        <span
                          className="absolute -top-2 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide"
                          style={{ background: accent, color: inkFor(accent) }}
                        >
                          Popular
                        </span>
                      )}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCups("custom")}
                  aria-pressed={cups === "custom"}
                  className="flex flex-col items-center justify-center rounded-2xl border-2 px-1 py-3 transition active:scale-95"
                  style={{
                    borderColor: cups === "custom" ? accent : "var(--bmc-line)",
                    background: cups === "custom" ? `color-mix(in srgb, ${accent} 11%, var(--bmc-surface))` : "var(--bmc-surface)",
                  }}
                >
                  <span className="text-2xl leading-none" style={{ color: accent }}>✦</span>
                  <span className="mt-2 text-sm font-extrabold">Other</span>
                  <span className="text-[11px] font-medium text-muted">Any RM</span>
                </button>
              </div>
            </div>

            {cups === "custom" && (
              <label className="bmc-fade-up flex items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 transition focus-within:border-accent">
                <span className="text-sm font-bold text-muted">RM</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step="0.5"
                  autoFocus
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  className="w-full bg-transparent text-2xl font-extrabold tabular-nums outline-none placeholder:text-muted/50"
                  placeholder="10"
                />
                <span className="shrink-0 text-[11px] text-muted">min RM 1</span>
              </label>
            )}

            <div className="space-y-2.5">
              <input
                value={donor}
                onChange={(e) => setDonor(e.target.value)}
                maxLength={40}
                placeholder="Your name or @handle (optional)"
                className="w-full rounded-2xl border border-line bg-raised px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:bg-surface"
              />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={200}
                rows={2}
                placeholder="Say something nice… (optional)"
                className="w-full resize-none rounded-2xl border border-line bg-raised px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:bg-surface"
              />
            </div>

            <button
              disabled={!validAmount}
              onClick={() => go("pay")}
              className="bmc-shimmer group flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-[15px] font-extrabold transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                background: accent,
                color: inkFor(accent),
                boxShadow: `0 14px 28px -12px ${accent}`,
              }}
            >
              Continue · {formatMYR(amount)}
              <IconArrow className="h-4 w-4 transition group-hover:translate-x-1" />
            </button>
          </div>
        )}

        {/* STEP 2 — pay */}
        {step === "pay" && (
          <div key="pay" className="space-y-4">
            <div className="bmc-fade-up flex items-center justify-between rounded-2xl p-3.5" style={{ background: `color-mix(in srgb, ${accent} 10%, var(--bmc-surface))`, border: `1px solid color-mix(in srgb, ${accent} 30%, transparent)` }}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl text-xl" style={{ background: accent }}>
                  <CoffeeCup size={28} steam={false} cup={inkFor(accent)} coffee={accent} />
                </span>
                <div>
                  <p className="text-sm font-bold leading-tight">{cupsText}</p>
                  <p className="text-xs text-muted">{donor ? `from ${donor}` : "Anonymous supporter"}</p>
                </div>
              </div>
              <p className="text-xl font-extrabold tabular-nums">{formatMYR(amount)}</p>
            </div>

            {config.methods.length > 1 && (
              <div className="grid grid-cols-2 gap-1 rounded-2xl bg-raised p-1">
                {config.methods.map((m) => {
                  const active = m === activeMethod;
                  return (
                    <button
                      key={m}
                      onClick={() => setMethod(m)}
                      className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                        active ? "bg-surface shadow-sm" : "text-muted hover:text-ink"
                      }`}
                    >
                      {m === "tng" ? <IconPhone className="h-4 w-4" /> : <IconWallet className="h-4 w-4" />}
                      {m === "tng" ? "Touch 'n Go" : "Crypto"}
                    </button>
                  );
                })}
              </div>
            )}

            {activeMethod === "tng" ? (
              <TngPanel key="tng" amount={amount} accent={accent} />
            ) : (
              <CryptoPanel key="crypto" amount={amount} accent={accent} />
            )}

            <button
              onClick={confirmPaid}
              className="flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-[15px] font-extrabold transition hover:brightness-105 active:scale-[0.98]"
              style={{ background: accent, color: inkFor(accent), boxShadow: `0 14px 28px -12px ${accent}` }}
            >
              <IconCheck className="h-4 w-4" /> I've completed the payment
            </button>
          </div>
        )}

        {/* STEP 3 — done */}
        {step === "done" && (
          <div key="done" className="relative space-y-5 text-center">
            <Confetti colors={[accent, "#fbbf24", "#34d399", "#60a5fa", "#f472b6", "#a78bfa"]} />
            <div className="bmc-pop mx-auto flex h-20 w-20 items-center justify-center rounded-full bmc-ring" style={{ background: accent, color: inkFor(accent) }}>
              <IconCheck className="h-10 w-10" />
            </div>
            <div className="bmc-fade-up" style={{ animationDelay: ".15s" }}>
              <h3 className="text-2xl font-extrabold tracking-tight">Thank you{donor ? `, ${donor}` : ""}! 🎉</h3>
              <p className="mx-auto mt-1.5 max-w-[300px] text-sm leading-relaxed text-muted">
                Your support means the world and keeps the coffee (and the code) flowing.
              </p>
            </div>

            {message && (
              <blockquote className="bmc-fade-up rounded-2xl bg-raised px-4 py-3 text-left text-sm italic text-muted" style={{ animationDelay: ".25s" }}>
                “{message}”
              </blockquote>
            )}

            <div className="bmc-fade-up overflow-hidden rounded-2xl border border-line text-left text-sm" style={{ animationDelay: ".3s" }}>
              {[
                ["Amount", formatMYR(amount)],
                ["Method", activeMethod === "tng" ? "Touch 'n Go eWallet" : "Crypto"],
                ["Reference", ref],
                ["Date", paidAt?.toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short" }) ?? ""],
              ].map(([k, v], i) => (
                <div key={k} className={`flex justify-between gap-4 px-4 py-2.5 ${i % 2 ? "bg-surface" : "bg-raised"}`}>
                  <span className="text-muted">{k}</span>
                  <span className="font-semibold tabular-nums">{v}</span>
                </div>
              ))}
            </div>

            <div className="bmc-fade-up flex gap-2" style={{ animationDelay: ".35s" }}>
              {mailto && (
                <a
                  href={mailto}
                  className="flex-1 rounded-2xl py-3.5 text-sm font-bold transition hover:brightness-105 active:scale-95"
                  style={{ background: accent, color: inkFor(accent) }}
                >
                  Send note to {config.name}
                </a>
              )}
              <button
                onClick={reset}
                className={`rounded-2xl border border-line py-3.5 text-sm font-bold transition hover:border-accent active:scale-95 ${mailto ? "px-5" : "flex-1"}`}
              >
                Buy another ☕
              </button>
            </div>
          </div>
        )}

        {/* Trust footer */}
        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <IconShield className="h-3.5 w-3.5 text-emerald-500" />
          Direct wallet-to-wallet · no middleman · 0% platform fee
        </div>
      </div>
    </div>
  );
}
