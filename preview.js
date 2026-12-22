/*
  LOCAL PREVIEW ONLY: a bar at the bottom for trying different fonts.
  Keys: ← → or 1-9 and 0 switch style, H hides the bar.

  It only runs on localhost or a file:// page; on the live site it does
  nothing. The trial fonts load from Google Fonts only while previewing.
  Once you've picked one, the font gets saved into the repo, and this file
  and its <script> tag in index.html are deleted.
*/
(function () {
  var host = location.hostname;
  var isLocal =
    location.protocol === "file:" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host === "0.0.0.0" ||
    /\.local$/.test(host);
  if (!isLocal) return;

  var SANS = ", system-ui, sans-serif";
  var SERIF = ", Georgia, serif";
  var MONO = ", ui-monospace, monospace";

  // css: extra rules for that style. "display" styles set the name and
  // the intro line in a second face.
  var STYLES = [
    { id: "hanken", label: "Hanken Grotesk", note: "current: friendly grotesk", css: "" },
    {
      id: "inter", label: "Inter", note: "neutral Swiss sans",
      css: ":root{--font:'Inter'" + SANS + ";--size:1.0625rem}body{letter-spacing:-0.011em}"
    },
    {
      id: "geist", label: "Geist", note: "crisp, technical sans",
      css: ":root{--font:'Geist'" + SANS + ";--size:1.0625rem}"
    },
    {
      id: "space", label: "Space Grotesk", note: "quirky, engineered grotesk",
      css: ":root{--font:'Space Grotesk'" + SANS + ";--size:1.0625rem}"
    },
    {
      id: "newsreader", label: "Newsreader", note: "editorial serif throughout",
      css: ":root{--font:'Newsreader'" + SERIF + ";--size:1.1875rem}"
    },
    {
      id: "garamond", label: "EB Garamond", note: "classical book serif",
      css: ":root{--font:'EB Garamond'" + SERIF + ";--size:1.25rem}"
    },
    {
      id: "source", label: "Source Serif", note: "sharp, modern serif",
      css: ":root{--font:'Source Serif 4'" + SERIF + ";--size:1.125rem}"
    },
    {
      id: "instrument", label: "Instrument + Inter", note: "display serif name and line, sans for the rest",
      css: ":root{--font:'Inter'" + SANS + ";--size:1.0625rem}body{letter-spacing:-0.011em}" +
        "header h1,.intro{font-family:'Instrument Serif'" + SERIF + ";font-weight:400;letter-spacing:0}" +
        "header h1{font-size:1.5rem;line-height:1}" +
        ".intro{font-size:2rem;line-height:1.15;max-width:20em}"
    },
    {
      id: "fraunces", label: "Fraunces + Hanken", note: "soft serif name and line, grotesk for the rest",
      css: "header h1,.intro{font-family:'Fraunces'" + SERIF + ";font-optical-sizing:auto}" +
        "header h1{font-weight:600}" +
        ".intro{font-size:1.5rem;line-height:1.3;font-weight:400;max-width:22em}"
    },
    {
      id: "mono", label: "Geist Mono", note: "monospace throughout",
      css: ":root{--font:'Geist Mono'" + MONO + ";--size:0.9375rem;--label:10.5em}"
    }
  ];

  var FONTS_URL =
    "https://fonts.googleapis.com/css2" +
    "?family=Inter:wght@400..700" +
    "&family=Geist:wght@400..700" +
    "&family=Space+Grotesk:wght@400..700" +
    "&family=Newsreader:opsz,wght@6..72,400..700" +
    "&family=EB+Garamond:wght@400..700" +
    "&family=Source+Serif+4:opsz,wght@8..60,400..700" +
    "&family=Instrument+Serif" +
    "&family=Fraunces:opsz,wght@9..144,400..700" +
    "&family=Geist+Mono:wght@400..700" +
    "&display=swap";

  var fonts = document.createElement("link");
  fonts.rel = "stylesheet";
  fonts.href = FONTS_URL;
  document.head.appendChild(fonts);

  var styleTag = document.createElement("style");
  document.head.appendChild(styleTag);

  var current = 0;
  var listeners = [];

  function find(id) {
    for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return i;
    return -1;
  }
  function set(i, remember) {
    current = (i + STYLES.length) % STYLES.length;
    styleTag.textContent = STYLES[current].css;
    if (remember) try { localStorage.setItem("fontStyle", STYLES[current].id); } catch (e) {}
    listeners.forEach(function (fn) { fn(); });
  }

  // Apply before the page paints: ?font= wins, then the saved pick.
  var fromUrl = find(new URLSearchParams(location.search).get("font"));
  var saved = -1;
  try { saved = find(localStorage.getItem("fontStyle")); } catch (e) {}
  if (fromUrl >= 0) set(fromUrl, true);
  else set(saved >= 0 ? saved : 0, false);

  var css =
    ".fp{position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:10;" +
    "display:flex;align-items:center;gap:.15rem;padding:.3rem;max-width:calc(100vw - 2rem);" +
    "font:500 13px/1 system-ui,sans-serif;letter-spacing:0;white-space:nowrap;color:var(--muted);" +
    "background:color-mix(in srgb,var(--bg) 82%,transparent);" +
    "-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);" +
    "border:1px solid var(--line);border-radius:999px;box-shadow:0 6px 24px -12px rgb(0 0 0/.35)}" +
    ".fp[hidden]{display:none}" +
    ".fp button{all:unset;cursor:pointer;box-sizing:border-box;height:26px;min-width:26px;" +
    "display:inline-flex;align-items:center;justify-content:center;border-radius:999px;color:var(--muted)}" +
    ".fp button:hover{color:var(--fg)}" +
    ".fp button[aria-pressed=true]{background:var(--fg);color:var(--bg)}" +
    ".fp button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}" +
    ".fp .fp-step{font-size:16px}" +
    ".fp .fp-name{color:var(--fg);font-weight:600;min-width:9.5rem;padding:0 .5rem}" +
    ".fp .fp-nums{display:inline-flex}" +
    "@media (max-width:44rem){.fp .fp-nums{display:none}}" +
    "@media print{.fp{display:none}}";

  function button(cls, text, title, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = text;
    b.title = title;
    b.addEventListener("click", onClick);
    return b;
  }

  function build() {
    var s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);

    var bar = document.createElement("div");
    bar.className = "fp";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Font style (local preview only)");

    bar.appendChild(button("fp-step", "‹", "Previous (←)", function () { set(current - 1, true); }));
    var name = document.createElement("span");
    name.className = "fp-name";
    bar.appendChild(name);
    bar.appendChild(button("fp-step", "›", "Next (→)", function () { set(current + 1, true); }));

    var nums = document.createElement("span");
    nums.className = "fp-nums";
    var numButtons = STYLES.map(function (st, i) {
      var b = button("", String(i + 1), (i + 1) + ". " + st.label + ": " + st.note, function () { set(i, true); });
      nums.appendChild(b);
      return b;
    });
    bar.appendChild(nums);
    document.body.appendChild(bar);

    function render() {
      var st = STYLES[current];
      name.textContent = (current + 1) + "  " + st.label;
      name.title = st.note;
      numButtons.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === current)); });
    }
    listeners.push(render);
    render();

    document.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") { set(current + 1, true); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { set(current - 1, true); e.preventDefault(); }
      else if (e.key === "h" || e.key === "H") bar.hidden = !bar.hidden;
      else if (/^[0-9]$/.test(e.key)) {
        var n = e.key === "0" ? 10 : parseInt(e.key, 10);
        if (n <= STYLES.length) set(n - 1, true);
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
