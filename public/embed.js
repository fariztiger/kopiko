/*!
 * Buy Me a Coffee — embeddable loader
 * Usage:  <script src="https://YOUR-HOST/embed.js" data-name="Your Name" async></script>
 *
 * data-mode      floating (default) | popup | inline
 * data-target    CSS selector to mount into (inline mode)
 * data-label     floating button text
 * data-position  right (default) | left
 * data-name, data-tagline, data-color, data-theme, data-price, data-methods, data-notify
 * data-app       override the URL of the hosted widget (defaults to the folder of embed.js)
 *
 * JS API:  window.BuyMeCoffee.open() / .close()
 * Any element with the attribute  data-bmc-open  opens the popup when clicked.
 */
(function () {
  "use strict";
  if (window.__bmcLoaded) return;
  window.__bmcLoaded = true;

  var script = document.currentScript;
  if (!script) {
    var all = document.getElementsByTagName("script");
    for (var i = all.length - 1; i >= 0; i--) {
      if (/embed\.js/.test(all[i].src)) { script = all[i]; break; }
    }
  }
  if (!script) return;

  var d = script.dataset || {};
  var base = d.app || new URL("./", script.src).href;
  var mode = d.mode || "floating";
  var KEYS = ["name", "tagline", "color", "theme", "price", "methods", "notify"];

  function widgetUrl(modal) {
    var u = new URL(base, location.href);
    u.searchParams.set("embed", "1");
    if (modal) u.searchParams.set("modal", "1");
    KEYS.forEach(function (k) { if (d[k]) u.searchParams.set(k, d[k]); });
    return u.toString();
  }

  function hex(c) {
    c = (c || "FF813F").replace("#", "");
    return /^[0-9a-f]{6}$/i.test(c) ? "#" + c : "#FF813F";
  }
  function inkFor(h) {
    var r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.66 ? "#1c1410" : "#ffffff";
  }

  /* ----------------------------- styles ----------------------------------- */
  var css = [
    ".bmc-embed-fab{position:fixed;bottom:20px;z-index:2147483000;display:inline-flex;align-items:center;gap:10px;border:0;cursor:pointer;",
    "padding:13px 20px 13px 16px;border-radius:999px;font:700 15px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;",
    "box-shadow:0 14px 34px -10px rgba(0,0,0,.45),0 2px 6px rgba(0,0,0,.15);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s;",
    "animation:bmc-embed-in .6s cubic-bezier(.2,.9,.3,1.2) both .4s}",
    ".bmc-embed-fab:hover{transform:translateY(-3px) scale(1.03)}",
    ".bmc-embed-fab:active{transform:scale(.97)}",
    ".bmc-embed-fab span.e{font-size:20px;display:inline-block;animation:bmc-embed-wiggle 3.5s ease-in-out infinite}",
    ".bmc-embed-ov{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:16px;",
    "background:rgba(20,10,4,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}",
    ".bmc-embed-ov.open{opacity:1;visibility:visible}",
    ".bmc-embed-box{position:relative;width:100%;max-width:468px;height:min(780px,100%);transform:translateY(24px) scale(.97);transition:transform .35s cubic-bezier(.2,.9,.3,1.1)}",
    ".bmc-embed-ov.open .bmc-embed-box{transform:none}",
    ".bmc-embed-box iframe{width:100%;height:100%;border:0;background:transparent;border-radius:28px}",
    ".bmc-embed-spin{position:absolute;top:50%;left:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:3px solid rgba(255,255,255,.25);border-top-color:#fff;animation:bmc-embed-rot .8s linear infinite}",
    ".bmc-embed-inline{display:block;width:100%;max-width:468px;margin:0 auto;border:0;background:transparent;height:760px;transition:height .25s}",
    "@keyframes bmc-embed-in{from{opacity:0;transform:translateY(20px) scale(.9)}to{opacity:1;transform:none}}",
    "@keyframes bmc-embed-wiggle{0%,86%,100%{transform:rotate(0)}90%{transform:rotate(-14deg)}94%{transform:rotate(12deg)}98%{transform:rotate(-6deg)}}",
    "@keyframes bmc-embed-rot{to{transform:rotate(360deg)}}",
    "@media (max-width:520px){.bmc-embed-ov{padding:0;align-items:flex-end}.bmc-embed-box{max-width:none;height:94%}.bmc-embed-box iframe{border-radius:28px 28px 0 0}}",
    "@media (prefers-reduced-motion:reduce){.bmc-embed-fab,.bmc-embed-fab span.e{animation:none}}"
  ].join("");
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  /* ------------------------------ modal ----------------------------------- */
  var overlay, frame, isOpen = false;

  function build() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "bmc-embed-ov";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Buy me a coffee");
    overlay.innerHTML = '<div class="bmc-embed-box"><div class="bmc-embed-spin"></div></div>';
    var box = overlay.firstChild;
    frame = document.createElement("iframe");
    frame.title = "Buy me a coffee";
    frame.setAttribute("allow", "clipboard-write");
    frame.setAttribute("allowtransparency", "true");
    frame.src = widgetUrl(true);
    frame.addEventListener("load", function () {
      var s = box.querySelector(".bmc-embed-spin");
      if (s) s.remove();
    });
    box.appendChild(frame);
    overlay.addEventListener("mousedown", function (e) { if (e.target === overlay) close(); });
    document.body.appendChild(overlay);
  }

  function open() {
    build();
    isOpen = true;
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(function () { overlay.classList.add("open"); });
  }
  function close() {
    if (!overlay) return;
    isOpen = false;
    overlay.classList.remove("open");
    document.documentElement.style.overflow = "";
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) close(); });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-bmc-open]");
    if (t) { e.preventDefault(); open(); }
  });

  /* messages coming from the widget iframes */
  var inlineFrame = null;
  window.addEventListener("message", function (e) {
    var m = e.data;
    if (!m || m.source !== "bmc") return;
    if (m.type === "close") close();
    if (m.type === "resize" && inlineFrame && e.source === inlineFrame.contentWindow) {
      inlineFrame.style.height = Math.max(420, m.height) + "px";
    }
  });

  window.BuyMeCoffee = { open: open, close: close, url: widgetUrl };

  /* ------------------------------ modes ----------------------------------- */
  function init() {
    if (mode === "floating") {
      var color = hex(d.color);
      var fab = document.createElement("button");
      fab.type = "button";
      fab.className = "bmc-embed-fab";
      fab.style.background = color;
      fab.style.color = inkFor(color);
      fab.style[d.position === "left" ? "left" : "right"] = "20px";
      fab.innerHTML = '<span class="e">☕</span><span></span>';
      fab.lastChild.textContent = d.label || "Buy me a coffee";
      fab.addEventListener("click", open);
      document.body.appendChild(fab);
    } else if (mode === "inline") {
      var target = d.target ? document.querySelector(d.target) : null;
      if (!target) {
        target = document.createElement("div");
        script.parentNode.insertBefore(target, script);
      }
      inlineFrame = document.createElement("iframe");
      inlineFrame.className = "bmc-embed-inline";
      inlineFrame.title = "Buy me a coffee";
      inlineFrame.loading = "lazy";
      inlineFrame.setAttribute("allow", "clipboard-write");
      inlineFrame.setAttribute("allowtransparency", "true");
      inlineFrame.src = widgetUrl(false);
      target.appendChild(inlineFrame);
    }
    /* mode === "popup": nothing rendered; use [data-bmc-open] or BuyMeCoffee.open() */
  }

  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
