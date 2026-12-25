// Theme registry. Each theme overrides the site's own CSS variables (see docs/PLAN.md).
// Shared by the content script and the popup (plain global, no modules).
(function (root) {
  // Bangla: bundled Anek Bangla ("CRX Bangla", variable width/weight) then the site's own "TS Bengali" as fallback.
  const sysMono = 'ui-monospace, "Cascadia Mono", "Cascadia Code", Consolas, "Courier New", "CRX Bangla", "TS Bengali", monospace';
  // Font style: applies on every theme, including Site default (see globalCss below), via html[data-crx-font].
  // "future" (bundled Share Tech Mono body + Orbitron headings), "pixel" (bundled VT323, the old pager look,
  // now pickable on any theme), "mono" (system monospace), "serif"/"rounded" (system stacks, no extra download),
  // "site" (leave the site's own font alone).
  const FONT_STACKS = {
    future: { body: `"CRX Flags", "CRX Mono", ${sysMono}`, display: `"CRX Flags", "CRX Display", Bahnschrift, "CRX Mono", ${sysMono}` },
    pixel: { body: `"CRX Flags", "CRX Pixel", ${sysMono}`, display: `"CRX Flags", "CRX Pixel", ${sysMono}` },
    mono: { body: sysMono, display: sysMono },
    serif: { body: 'Georgia, Cambria, "Times New Roman", Times, serif', display: 'Georgia, Cambria, "Times New Roman", Times, serif' },
    rounded: { body: '"SF Pro Rounded", ui-rounded, "Segoe UI", system-ui, sans-serif', display: '"SF Pro Rounded", ui-rounded, "Segoe UI", system-ui, sans-serif' }
  };
  // Pager device width per size step; always clamped to the viewport so it never overflows a small window.
  const PAGER_W = { xs: 340, sm: 400, md: 460, lg: 540, xl: 640 };

  const THEMES = {
    default: { label: "Site default", group: "Standard", vars: null },

    midnight: {
      label: "Midnight", group: "Standard", scheme: "dark",
      vars: { bg: "#0b1020", dots: "#18203a", card: "#121a31", "card-glass": "rgba(18,26,49,.82)", soft: "#0e1528",
        ink: "#e6ebff", muted: "#8f9cc4", line: "#233055", green: "#6c8cff", "green-2": "#839eff",
        "green-dark": "#5470e6", "on-green": "#050a1c" }
    },
    sunset: {
      label: "Sunset", group: "Standard", scheme: "light",
      vars: { bg: "#fff1e6", dots: "#ffd9bd", card: "#ffffff", "card-glass": "rgba(255,255,255,.8)", soft: "#fff7f0",
        ink: "#3a1d10", muted: "#8a6652", line: "#f3d5c0", green: "#c23f18", "green-2": "#c9441b",
        "green-dark": "#a33212", "on-green": "#ffffff" }
    },

    "term-green": {
      crt: true,
      cyberBg: true,
      label: "Terminal Green (dark)", group: "Retro terminal", scheme: "dark", retro: true, glow: "#33ff66",
      vars: { bg: "#020a04", dots: "#06200d", card: "#04120a", "card-glass": "rgba(4,18,10,.9)", soft: "#03100a",
        ink: "#33ff66", muted: "#1fa845", line: "#0f5a26", green: "#33ff66", "green-2": "#66ff8a",
        "green-dark": "#1fcc4d", "on-green": "#001a08", red: "#ff5555", "brand-red": "#ff5555", "red-soft": "rgba(255,85,85,.12)" }
    },
    "term-amber": {
      crt: true,
      cyberBg: true,
      label: "Terminal Amber (dark)", group: "Retro terminal", scheme: "dark", retro: true, glow: "#ffb000",
      vars: { bg: "#0d0700", dots: "#241500", card: "#140c00", "card-glass": "rgba(20,12,0,.9)", soft: "#100900",
        ink: "#ffb000", muted: "#b37a00", line: "#5c3d00", green: "#ffb000", "green-2": "#ffc233",
        "green-dark": "#e09b00", "on-green": "#1a0f00", red: "#ff6a4d", "brand-red": "#ff6a4d", "red-soft": "rgba(255,106,77,.12)" }
    },
    "term-80s": {
      label: "80s Terminal (C64 blue)", group: "Retro terminal", scheme: "dark", retro: true, crt: true, cyberBg: true, glow: "#b8b0ff",
      vars: { bg: "#2a2370", dots: "#352d8a", card: "#322a80", "card-glass": "rgba(50,42,128,.9)", soft: "#2d2575",
        ink: "#d2ccff", muted: "#aaa2f0", line: "#5d52c4", green: "#8fe3ff", "green-2": "#b0eeff",
        "green-dark": "#6cc8e6", "on-green": "#1c1650", red: "#ff9a9a", "brand-red": "#ff9a9a", "red-soft": "rgba(255,154,154,.14)" }
    },
    "term-90s": {
      label: "90s Terminal (DOS blue)", group: "Retro terminal", scheme: "dark", retro: true, crt: true, cyberBg: true,
      vars: { bg: "#0000a0", dots: "#0000b8", card: "#0000b0", "card-glass": "rgba(0,0,176,.92)", soft: "#00009a",
        ink: "#ffffff", muted: "#c8c8ff", line: "#6a6aff", green: "#ffff55", "green-2": "#ffff88",
        "green-dark": "#e8e83c", "on-green": "#00007a", red: "#ff9090", "brand-red": "#ff9090", "red-soft": "rgba(255,144,144,.16)" }
    },
    "term-glitch": {
      label: "Glitch Terminal (cyberpunk)", group: "Retro terminal", scheme: "dark", retro: true, crt: true, cyberBg: true, glitch: true,
      vars: { bg: "#07040d", dots: "#16082c", card: "#0f0819", "card-glass": "rgba(15,8,25,.9)", soft: "#0a0612",
        ink: "#e6fffb", muted: "#9bb2c2", line: "#4a2470", green: "#00ffe1", "green-2": "#5ffff0",
        "green-dark": "#00cdb4", "on-green": "#02100e", red: "#ff4fa6", "brand-red": "#ff4fa6", "red-soft": "rgba(255,79,166,.14)" }
    },
    "pager-lcd": {
      label: "Pager LCD (classic)", group: "Pager", scheme: "light", retro: true, pager: true,
      vars: { bg: "#aebd97", dots: "#a1b088", card: "#bccaa6", "card-glass": "rgba(188,202,166,.9)", soft: "#a8b791",
        ink: "#18230f", muted: "#3f4f34", line: "#62734f", green: "#1f3318", "green-2": "#2a4421",
        "green-dark": "#142210", "on-green": "#d3dfbd", red: "#7a1717", "brand-red": "#7a1717", "red-soft": "rgba(122,23,23,.12)" }
    },
    "pager-night": {
      label: "Pager Backlight (teal)", group: "Pager", scheme: "dark", retro: true, pager: true,
      vars: { bg: "#0b3a34", dots: "#10473f", card: "#0f4740", "card-glass": "rgba(15,71,64,.9)", soft: "#0d403a",
        ink: "#c4ffeb", muted: "#86d4bc", line: "#2c7d6e", green: "#7dffd0", "green-2": "#a5ffe2",
        "green-dark": "#4fe6b4", "on-green": "#04201b", red: "#ff9d9d", "brand-red": "#ff9d9d", "red-soft": "rgba(255,157,157,.14)" }
    },
    "term-paper": {
      label: "Terminal Paper (light)", group: "Retro terminal", scheme: "light", retro: true,
      vars: { bg: "#f1ecd9", dots: "#e0d9bd", card: "#faf6e6", "card-glass": "rgba(250,246,230,.9)", soft: "#ece6cf",
        ink: "#1d2a1d", muted: "#5b6a55", line: "#b9b394", green: "#1d4d2b", "green-2": "#276339",
        "green-dark": "#143a20", "on-green": "#f1ecd9", red: "#a32020", "brand-red": "#a32020", "red-soft": "#f3dcd3" }
    }
  };

  // The site hard-codes some colours instead of using its variables (rgba(0,106,78,.x) green tints, #fff on green,
  // #8fe0bf mint text for dark mode, #1fa77a badges). These selector groups are re-pointed at the theme variables.
  const GREEN_BOX  = '.in-short,.doc .wt-behind,.tr-hero,.home-new';
  const GREEN_CHIP = '.promise-badge,.net-banner.is-connected,.net-banner.is-back,.email-btn,.help-done-icon,' +
    '.fb-chip[aria-pressed="true"],.fb-tile[aria-pressed="true"],.fr-tag,.up-new,.sup-kpr,.tr-green,.tr-status.tr-on,' +
    '.wt-cta-ico,.tr-empty-ico,.fr-ring.is-done,.chat-head .fr-ring.is-ready,.chat-head .fr-ring.is-done';
  const RED_CHIP   = '.email-btn-red,.up-safety,.tr-red,.pick-red';
  const ON_GREEN   = '.sup-call,.wt-n,.wt-cta-go,.doc .lang-switch a[aria-current="true"],.ct-badge,.up-latest,' +
    '.home-new-tag,.fr-badge,.sf-steps li::before,.pr-steps b';
  const DOTS       = '.online i,.home-online i,.fr-list .st.on,.chat-head .fr-ring.is-ready::after,.ha-tag>i';

  function extraCss(sel, t) {
    const txt = t.scheme === "dark" ? "var(--green-2)" : "var(--green-dark)";
    const mix = (c, n) => `color-mix(in srgb,var(--${c}) ${n}%,transparent)`;
    return (
      `${sel} :is(${GREEN_BOX}){background:${mix("green", 9)} !important;border-color:${mix("green", 28)} !important;}` +
      `${sel} :is(${GREEN_CHIP}){background:${mix("green", 14)} !important;border-color:${mix("green", 32)} !important;color:${txt} !important;}` +
      `${sel} :is(.home-new a){color:${txt} !important;}` +
      `${sel} :is(${RED_CHIP}){background:${mix("red", 12)} !important;border-color:${mix("red", 32)} !important;color:var(--red) !important;}` +
      `${sel} :is(${ON_GREEN}){background-color:var(--green) !important;color:var(--on-green) !important;}` +
      `${sel} :is(${DOTS}){background:var(--green-2) !important;box-shadow:0 0 0 3px ${mix("green-2", 25)} !important;}` +
      `${sel} .msg .tick.seen{color:var(--on-green) !important;}` +
      `${sel} .msg-me:not(.is-failed):not(.is-stopped){background:var(--green) !important;}`
    );
  }

  const retroCss = (sel, t) => {
    return `${sel}{--radius:0px;--shadow:none;--shadow-big:none;font-stretch:${t.pager ? "78%" : t.glitch ? "108%" : "92%"};}` +
    `${sel} *{border-radius:0 !important;}` +
    // the home scenery is a drawing, not UI: keep its sun round and its sand bank curved
    `${sel} :is(.bd-art,.scn) :is(.sun,.sunny,.sunny::after,.sun::after){border-radius:50% !important;}` +
    `${sel} .scn .sand{border-radius:50% 50% 0 0 / 34% 22% 0 0 !important;}` +
    `${sel} body{letter-spacing:.2px;}` +
    `${sel} :is(#rc-text,#dm-text){caret-color:var(--green);caret-shape:block;}` +
    // prompt prefix goes on the text span (the site uses .msg::before for its swipe-to-reply arrow, and big-emoji messages stay clean)
    `${sel} .msg-me:not(.is-emoji):not(.is-gone) .txt::before{content:"$ ";opacity:.7;}` +
    `${sel} .msg-them:not(.is-emoji):not(.is-gone) .txt::before{content:"> ";color:var(--green);}` +
    `${sel} .msg-them{border:1px solid var(--line);}` +
    // keep retro themes to one hue: blue/purple/amber tags and tips become neutral / theme-coloured
    `${sel} :is(.up-better,.up-privacy,.up-fix,.tr-blue,.tr-amber){background:color-mix(in srgb,var(--muted) 18%,transparent) !important;color:var(--ink) !important;}` +
    `${sel} :is(.doc .up-tip,.doc .pr-warn){background:color-mix(in srgb,var(--green) 7%,transparent) !important;border-color:var(--line) !important;}` +
    `${sel} :is(.up-tip b,.doc .pr-warn h2){color:var(--green-2) !important;}` +
    `${sel} :is(.btn,.start-main,.next-btn,.pick,.set-row,.scope-opt span){border:1px solid var(--line);}` +
    (t.glow ? `${sel} body{text-shadow:0 0 4px ${t.glow}55;}` : "") +
    (t.glitch ? `${sel} body{animation:crx-glitch 4s infinite;text-shadow:-1px 0 #ff2e93,1px 0 #00ffe1;}` +
      `@keyframes crx-glitch{0%,90%,100%{text-shadow:-1px 0 #ff2e93,1px 0 #00ffe1;}91%{text-shadow:-6px 0 #ff2e93,6px 0 #00ffe1;}` +
      `93%{text-shadow:5px 0 #ff2e93,-5px 0 #00ffe1;}95%{text-shadow:-3px 1px #ff2e93,3px -1px #00ffe1;}97%{text-shadow:2px 0 #ff2e93,-2px 0 #00ffe1;}}` : "") +
    `@media (prefers-reduced-motion:reduce){${sel},${sel}::before,${sel}::after,${sel} *,${sel} *::before,${sel} *::after{animation:none !important;transition:none !important;}}`;
  };

  // CRT TV look: scanlines + vignette (html::before) and a rounded black bezel (html::after).
  // Both are pointer-events:none overlays below the in-page switcher (which sits at z-index 2147483647).
  const crtCss = (sel) =>
    `${sel}::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:2147483640;` +
    `background:repeating-linear-gradient(to bottom,rgba(0,0,0,0) 0,rgba(0,0,0,0) 2px,rgba(0,0,0,.22) 3px),` +
    `radial-gradient(ellipse at center,rgba(0,0,0,0) 58%,rgba(0,0,0,.5) 100%);animation:crx-flicker .12s steps(2) infinite;}` +
    `${sel}::after{content:"";position:fixed;inset:8px;pointer-events:none;z-index:2147483641;border-radius:26px;` +
    `box-shadow:0 0 0 60px #050505,inset 0 0 0 2px #262626,inset 0 0 90px 8px rgba(0,0,0,.65);}` +
    `@keyframes crx-flicker{0%{opacity:.96}100%{opacity:1}}`;


  // Pager skin: the site is squeezed into a narrow LCD "screen" (body becomes a fixed box) inside a drawn device body.
  // html = plastic shell, html::after = LCD glass (recess, glare, pixel grid). No label/buttons/speaker decoration -
  // just the screen and its bezel, so the drag handle (resizer.js) has a plain edge to grab.
  // pagerW (from the drag handle, in px) beats the pagerSize preset when set; cleared by picking a preset.
  const pagerCss = (sel, t, opts) => {
    const lcd = t.scheme === "light";
    const w = (opts && opts.pagerW) || PAGER_W[(opts && opts.pagerSize)] || PAGER_W.md;
    return (
      `${sel}{--pg-w:min(${w}px,calc(100vw - 28px));--pg-t:20px;--pg-b:20px;font-size:118%;` +
      `background:radial-gradient(ellipse at 50% 15%,#43464e 0,#2b2d33 55%,#1d1f23 100%) fixed !important;overflow:hidden !important;}` +
      `${sel} body{position:fixed !important;top:var(--pg-t) !important;bottom:var(--pg-b) !important;left:0 !important;right:0 !important;` +
      `margin:0 auto !important;width:var(--pg-w) !important;height:auto !important;min-height:0 !important;overflow-x:hidden !important;overflow-y:auto !important;` +
      `contain:layout;border-radius:12px !important;scrollbar-width:thin;scrollbar-color:var(--green) transparent;}` +
      // squeeze the site's layout into the narrow screen
      `${sel} :is(.screen,.screen-home,.gate-inner,.screen-banned){min-height:100% !important;}` +
      `${sel} .screen-chat{height:100% !important;max-width:none !important;min-height:0 !important;}` +
      // the chat now lives in a fixed full-viewport #rc wrapper: keep it inside the pager screen
      `${sel} .rc{height:100% !important;transform:none !important;grid-template-columns:minmax(0,1fr) !important;}` +
      `${sel} :is(.rc-box,.rc-side){height:100% !important;max-height:100% !important;}` +
      `${sel} .rc-box{padding:10px !important;max-width:none !important;}` +
      // settings column (docked by the site on wide windows) becomes an overlay inside the pager screen
      `${sel} .rc-side:empty{display:none !important;}` +
      `${sel} body.set-docked .rc-side{position:absolute !important;inset:0 !important;width:auto !important;z-index:20;padding:10px !important;background:var(--bg);overflow-y:auto !important;scrollbar-width:thin;scrollbar-color:var(--green) transparent;}` +
      // one scrollbar only: the pager body never scrolls while the chat is open
      `${sel} body.rc-open{overflow:hidden !important;}` +
      `${sel} .messages,${sel} .rc-scroll{scrollbar-width:thin;scrollbar-color:var(--green) transparent;}` +
      `${sel} .home-art{display:none !important;}` +
      `${sel} .home-inner{display:block !important;width:100% !important;max-width:none !important;padding:14px !important;border:0 !important;box-shadow:none !important;background:transparent !important;}` +
      // the Bangladesh scenery sits at the bottom of .home-inner and is sized for the window, not the narrow screen:
      // shrink it and reserve room so it never covers the text
      `${sel} .home-inner:has(>.bd-art){padding-bottom:84px !important;}` +
      `${sel} .home-inner>.bd-art{--s:72px;--x:34%;}` +
      `${sel} .screen-home .top-bar{width:100% !important;padding:8px 10px !important;}` +
      `${sel} .home-inner h1{font-size:2rem !important;}` +
      // plastic shell: just the LCD glass (recess, glare, pixel grid), no label/buttons/speaker
      `${sel}::after{content:"";position:fixed;top:var(--pg-t);bottom:var(--pg-b);left:0;right:0;margin:0 auto;width:var(--pg-w);border-radius:12px;` +
      `pointer-events:none;z-index:2147483641;` +
      `box-shadow:inset 0 0 0 3px #0e0f12,inset 0 8px 18px rgba(0,0,0,${lcd ? ".38" : ".55"}),0 0 0 6px #17191d,0 0 0 8px #3b3e46,0 10px 30px rgba(0,0,0,.5);` +
      `background:linear-gradient(160deg,rgba(255,255,255,${lcd ? ".16" : ".07"}) 0,rgba(255,255,255,0) 38%),` +
      `repeating-linear-gradient(0deg,rgba(0,0,0,${lcd ? ".07" : ".16"}) 0 1px,rgba(0,0,0,0) 1px 3px),` +
      `repeating-linear-gradient(90deg,rgba(0,0,0,${lcd ? ".05" : ".10"}) 0 1px,rgba(0,0,0,0) 1px 3px);}`
    );
  };

  // Motion: message entrance, a sleeker typing indicator, button/input glow. Applied to every themed theme
  // (not just retro) so Midnight/Sunset get a lighter touch of the same language; retro/pager/glitch get the
  // full neon treatment. All of it is covered by the single prefers-reduced-motion block at the end.
  function motionCss(sel, t) {
    const neon = t.retro || t.pager; // flashier on terminal/pager skins, subtle elsewhere
    const glowC = t.glow || "var(--green-2)";
    const dur = neon ? ".42s" : ".28s";
    const dist = neon ? "18px" : "10px";

    let css =
      // --- message entrance: slide + fade, mirrored for me/them. ONLY on .crx-new (added by content.js to genuinely new
      // messages): the site rebuilds the whole message list on every change, so animating every .msg replayed it all each time ---
      `${sel} .msg.crx-new{animation-duration:${dur};animation-timing-function:cubic-bezier(.22,.9,.3,1);animation-fill-mode:both;}` +
      `${sel} .msg-them.crx-new{animation-name:crx-in-left;}` +
      `${sel} .msg-me.crx-new{animation-name:crx-in-right;}` +
      `${sel} .msg-system.crx-new{animation:crx-in-fade .3s ease both;}` +
      `@keyframes crx-in-left{from{opacity:0;transform:translate(-${dist},4px) scale(.95);}to{opacity:1;transform:none;}}` +
      `@keyframes crx-in-right{from{opacity:0;transform:translate(${dist},4px) scale(.95);}to{opacity:1;transform:none;}}` +
      `@keyframes crx-in-fade{from{opacity:0;}to{opacity:1;}}` +
      // --- typing indicator: three dots -> an equalizer made of bars ---
      `${sel} .typing{align-items:flex-end;gap:3px;height:16px;padding-bottom:0;box-sizing:content-box;}` +
      `${sel} .typing span{width:3px;height:100%;border-radius:1px;background:linear-gradient(${glowC},var(--green));` +
      `animation:crx-eq .9s ease-in-out infinite;transform-origin:bottom;}` +
      `${sel} .typing span:nth-child(1){animation-delay:0s}` +
      `${sel} .typing span:nth-child(2){animation-delay:.15s}` +
      `${sel} .typing span:nth-child(3){animation-delay:.3s}` +
      `@keyframes crx-eq{0%,100%{transform:scaleY(.35);opacity:.55}50%{transform:scaleY(1);opacity:1}}` +
      `${sel} .typing em{color:${neon ? "var(--green-2)" : "var(--muted)"};}` +
      // --- interactive glow: buttons get a hover ring + press dip, the composer gets a focus ring ---
      `${sel} :is(.btn,.start-main,.next-btn,.send,.pick,.set-row,.icon-btn){transition:transform .15s ease,box-shadow .25s ease,filter .15s ease;}` +
      `${sel} :is(.btn,.start-main,.next-btn,.send):hover{box-shadow:0 0 0 1px ${glowC},0 0 ${neon ? "16px" : "8px"} color-mix(in srgb,var(--green) ${neon ? 60 : 35}%,transparent);}` +
      `${sel} :is(.btn,.start-main,.next-btn,.send,.pick):active{transform:scale(.96);filter:brightness(1.12);}` +
      `${sel} :is(#rc-text,#dm-text){transition:box-shadow .2s ease;}` +
      `${sel} :is(#rc-text,#dm-text):focus{outline:none;box-shadow:0 0 0 2px ${glowC},0 0 ${neon ? "14px" : "6px"} color-mix(in srgb,var(--green) ${neon ? 55 : 30}%,transparent);}`;

    if (neon) {
      // a quick neon flash on arrival, on top of the slide: feels like the message "charges in"
      css +=
        `${sel} .msg-them.crx-new{animation-name:crx-in-left,crx-glow-them;animation-duration:${dur},.6s;}` +
        `${sel} .msg-me.crx-new{animation-name:crx-in-right,crx-glow-me;animation-duration:${dur},.6s;}` +
        `@keyframes crx-glow-them{0%{box-shadow:0 0 14px 1px ${glowC};}100%{box-shadow:none;}}` +
        `@keyframes crx-glow-me{0%{box-shadow:0 0 14px 1px var(--green);}100%{box-shadow:none;}}`;
    }
    if (t.glitch) {
      // messages "resolve" in: a quick vertical scan reveal instead of a plain fade
      css +=
        `${sel} .msg.crx-new{animation-name:crx-scan,${neon ? "crx-in-left" : "crx-in-left"};}` +
        `@keyframes crx-scan{0%{clip-path:inset(0 0 100% 0);}60%{clip-path:inset(0 0 0% 0);}100%{clip-path:inset(0 0 0% 0);}}`;
    }
    css += `@media (prefers-reduced-motion:reduce){${sel} *,${sel} *::before,${sel} *::after{animation:none !important;transition:none !important;}}`;
    return css;
  }

  // Turns a theme into CSS. `html[data-crx-theme]` (0,1,1) beats the site's :root / [data-theme] (0,1,0).
  function buildCss(id, opts) {
    const t = THEMES[id];
    if (!t || !t.vars) return "";
    const sel = `html[data-crx-theme="${id}"]`;
    const decl = Object.entries(t.vars).map(([k, v]) => `--${k}:${v};`).join("");
    const crt = t.crt && (!opts || opts.crt !== false);
    return `${sel}{${decl}color-scheme:${t.scheme};}` + extraCss(sel, t) + motionCss(sel, t) + (t.retro ? retroCss(sel, t) : "") + (crt ? crtCss(sel) : "") + (t.pager ? pagerCss(sel, t, opts) : "") + emojiCss(sel);
  }

  // Emoji-only messages (the site's .is-emoji): no bubble at all in any theme, and a bit bigger than the site's 2.6rem.
  // Placed last and !important so it beats the theme's bubble fill (.msg-me green), retro border, neon glow and text-glow.
  function emojiCss(sel) {
    const m = `${sel} .msg.is-emoji:is(.msg-me,.msg-them)`;
    return `${m}{background:none !important;border:0 !important;box-shadow:none !important;text-shadow:none !important;` +
      `padding:0 4px !important;font-size:3.4rem !important;line-height:1.15 !important;}` +
      `${m} .txt{text-shadow:none !important;}`;
  }

  // Font style and text size: independent of the colour theme, so they also work on "Site default".
  // Keyed off their own html[data-crx-font]/html[data-crx-scale] attributes, set regardless of the chosen theme.
  function globalCss(opts) {
    const o = opts || {};
    let css = "";
    const f = o.font && o.font !== "site" ? FONT_STACKS[o.font] : null;
    if (f) {
      const sel = `html[data-crx-font="${o.font}"]`;
      css += `${sel}{--font:${f.body};}` +
        `${sel} *{font-family:${f.body} !important;}` +
        `${sel} :is(h1,h2,h3,.brand,.btn,.start-main,.next-btn,.pick,.set-row,.chat-head strong,.up-latest,.home-new-tag){font-family:${f.display} !important;letter-spacing:.03em;}`;
    }
    if (o.textScale && o.textScale !== 100) {
      css += `html[data-crx-scale="${o.textScale}"]{font-size:${o.textScale}%;}`;
    }
    return css;
  }

  root.CRX_THEMES = THEMES;
  root.crxBuildCss = buildCss;
  root.crxGlobalCss = globalCss;
})(typeof self !== "undefined" ? self : window);
