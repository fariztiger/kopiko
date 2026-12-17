import { useState } from "react";
import { TNG_LINK, formatMYR } from "../lib/config";
import { useCopy, useIsMobile } from "../lib/hooks";
import { IconCheck, IconCopy, IconExternal, QRFrame } from "./parts";

const TNG_BLUE = "#005ABB";

export default function TngPanel({ amount, accent }: { amount: number; accent: string }) {
  const mobile = useIsMobile();
  const { copied, copy } = useCopy();
  const [showQr, setShowQr] = useState(!mobile);
  const amountText = amount.toFixed(2);

  return (
    <div className="bmc-fade-up space-y-4">
      {/* Amount to key in */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-raised p-3.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Key in this amount</p>
          <p className="text-2xl font-extrabold tracking-tight">{formatMYR(amount)}</p>
        </div>
        <button
          onClick={() => copy(amountText, "amt")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold transition hover:border-accent active:scale-95"
        >
          {copied === "amt" ? <IconCheck className="h-3.5 w-3.5 text-emerald-500" /> : <IconCopy className="h-3.5 w-3.5" />}
          {copied === "amt" ? "Copied" : amountText}
        </button>
      </div>

      {/* Deeplink button */}
      <a
        href={TNG_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="bmc-shimmer group flex items-center justify-between gap-3 rounded-2xl p-4 text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 active:scale-[0.99]"
        style={{
          background: `linear-gradient(135deg, ${TNG_BLUE}, #0a7bff)`,
          boxShadow: "0 14px 30px -12px rgba(0,90,187,.7)",
        }}
      >
        <span className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-black" style={{ color: TNG_BLUE }}>
            <span className="-mt-0.5 tracking-tighter">TnG</span>
          </span>
          <span className="text-left">
            <span className="block text-sm font-bold leading-tight">Open Touch 'n Go eWallet</span>
            <span className="block text-xs text-white/80">{mobile ? "Opens the app instantly" : "Best on your phone"}</span>
          </span>
        </span>
        <IconExternal className="h-5 w-5 transition group-hover:translate-x-0.5" />
      </a>

      {/* QR */}
      {showQr ? (
        <div className="bmc-fade-up flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line p-4">
          <QRFrame value={TNG_LINK} size={164} accent={TNG_BLUE} color={TNG_BLUE} glyph="T" />
          <p className="text-center text-xs text-muted">
            On desktop? Scan with your phone camera or the <b className="text-ink">TnG eWallet</b> scanner.
          </p>
        </div>
      ) : (
        <button onClick={() => setShowQr(true)} className="w-full rounded-xl border border-dashed border-line py-2.5 text-xs font-semibold text-muted transition hover:border-accent hover:text-ink">
          Show QR code instead
        </button>
      )}

      {/* Steps */}
      <ol className="space-y-2.5 text-[13px]">
        {[
          ["Open the link", "Tap the button or scan the QR code."],
          ["Enter the amount", `Type ${formatMYR(amount)} (copied above) and confirm.`],
          ["Come back here", "Tap “I've paid” so I can say thank you."],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-3">
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
              style={{ background: `color-mix(in srgb, ${accent} 18%, transparent)`, color: accent }}
            >
              {i + 1}
            </span>
            <span>
              <b className="font-semibold">{t}.</b> <span className="text-muted">{d}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
