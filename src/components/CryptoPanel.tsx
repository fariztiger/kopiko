import { useMemo, useState } from "react";
import { NETWORKS, formatMYR, paymentUri, shortAddr, type NetworkDef, type TokenDef } from "../lib/config";
import { useCopy, useNow, usePrices } from "../lib/hooks";
import { CoinBadge, IconAlert, IconCheck, IconCopy, IconExternal, IconRefresh, QRFrame } from "./parts";

function fmtAmount(n: number, dp: number) {
  // round UP so the supporter never underpays by rounding
  const f = 10 ** dp;
  return (Math.ceil(n * f - 1e-9) / f).toFixed(dp);
}

export default function CryptoPanel({ amount, accent }: { amount: number; accent: string }) {
  const [netId, setNetId] = useState<NetworkDef["id"]>("sol");
  const [tokenId, setTokenId] = useState("native");
  const { prices, live, loading, updatedAt, refresh } = usePrices();
  const { copied, copy } = useCopy();
  const now = useNow(5000);

  const net = NETWORKS.find((n) => n.id === netId)!;
  const token: TokenDef = net.tokens.find((t) => t.id === tokenId) ?? net.tokens[0];

  const { amountStr, rate, uri } = useMemo(() => {
    const rate = prices[token.cg];
    const raw = amount / rate;
    const amountStr = fmtAmount(raw, token.display);
    return { rate, amountStr, uri: paymentUri(net, token, amountStr) };
  }, [prices, token, amount, net]);

  const qrValue = uri ?? net.address;
  const ago = updatedAt ? Math.max(0, Math.round((now - updatedAt) / 1000)) : null;

  return (
    <div className="bmc-fade-up space-y-4">
      {/* Network picker */}
      <div className="bmc-scroll -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {NETWORKS.map((n) => {
          const active = n.id === netId;
          return (
            <button
              key={n.id}
              onClick={() => {
                setNetId(n.id);
                setTokenId("native");
              }}
              className="flex shrink-0 items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold transition active:scale-95"
              style={{
                borderColor: active ? n.color : "var(--bmc-line)",
                background: active ? `color-mix(in srgb, ${n.color} 12%, transparent)` : "var(--bmc-surface)",
              }}
            >
              <CoinBadge color={n.color} glyph={n.glyph} size={22} />
              {n.name}
            </button>
          );
        })}
      </div>

      {/* Token toggle */}
      {net.tokens.length > 1 && (
        <div className="flex rounded-xl bg-raised p-1">
          {net.tokens.map((t) => (
            <button
              key={t.id}
              onClick={() => setTokenId(t.id)}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold transition ${
                t.id === token.id ? "bg-surface shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* QR + amount */}
      <div key={`${net.id}-${token.id}`} className="bmc-fade-up flex flex-col items-center gap-3 rounded-3xl border border-line bg-raised px-4 py-5">
        <QRFrame value={qrValue} color={net.color} glyph={net.glyph} accent={net.color} size={176} />

        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Send exactly</p>
          <button
            onClick={() => copy(amountStr, "amt")}
            className="group mt-0.5 inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight"
            title="Copy amount"
          >
            <span className="tabular-nums">{amountStr}</span>
            <span style={{ color: net.color }}>{token.symbol}</span>
            <span className="rounded-lg border border-line bg-surface p-1.5 text-muted transition group-hover:text-ink">
              {copied === "amt" ? <IconCheck className="h-3.5 w-3.5 text-emerald-500" /> : <IconCopy className="h-3.5 w-3.5" />}
            </span>
          </button>
          <p className="text-xs text-muted">≈ {formatMYR(amount)}</p>
        </div>

        <p className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-medium text-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${uri ? "bg-emerald-500" : "bg-amber-500"}`} />
          {uri ? "QR includes address + amount" : "QR contains the address only — enter the amount manually"}
        </p>
      </div>

      {/* Address */}
      <div className="rounded-2xl border border-line bg-surface p-3.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">{net.name} address</span>
          <a
            href={net.explorer(net.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted transition hover:text-ink"
          >
            Explorer <IconExternal className="h-3 w-3" />
          </a>
        </div>
        <div className="flex items-center gap-2">
          <code className="min-w-0 flex-1 break-all rounded-lg bg-raised px-2.5 py-2 font-mono text-[12px] leading-snug" title={net.address}>
            <span className="hidden min-[400px]:inline">{net.address}</span>
            <span className="min-[400px]:hidden">{shortAddr(net.address, 12, 10)}</span>
          </code>
          <button
            onClick={() => copy(net.address, "addr")}
            className="flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-accent-ink transition hover:brightness-110 active:scale-95"
            style={{ background: accent }}
          >
            {copied === "addr" ? <IconCheck className="h-3.5 w-3.5" /> : <IconCopy className="h-3.5 w-3.5" />}
            {copied === "addr" ? "Copied" : "Copy"}
          </button>
        </div>
        {uri && (
          <a
            href={uri}
            className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-line py-2 text-xs font-semibold transition hover:border-accent"
          >
            Open in wallet app <IconExternal className="h-3 w-3" />
          </a>
        )}
      </div>

      {/* Network warning */}
      <div className="flex gap-2.5 rounded-2xl p-3 text-xs leading-relaxed" style={{ background: "color-mix(in srgb, #f59e0b 14%, transparent)" }}>
        <IconAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <p>
          Only send <b>{token.symbol}</b> on <b>{net.standard}</b>. Funds sent on a different network can't be recovered.
        </p>
      </div>

      {/* Rate */}
      <div className="flex items-center justify-between text-[11px] text-muted">
        <span>
          1 {token.symbol} ≈ {formatMYR(rate)}
          {!live && <span className="ml-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-600">estimated</span>}
        </span>
        <button onClick={refresh} className="inline-flex items-center gap-1 font-semibold transition hover:text-ink">
          <IconRefresh className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Updating" : ago !== null ? (ago < 5 ? "Just now" : ago < 60 ? `${ago}s ago` : `${Math.round(ago / 60)}m ago`) : "Refresh"}
        </button>
      </div>
    </div>
  );
}
