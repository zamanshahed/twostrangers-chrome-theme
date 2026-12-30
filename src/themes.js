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
    },
    vscode: {
      label: "VS Code (Dark+) [Beta]", group: "IDE / Stealth", scheme: "dark", vscode: true,
      vars: { bg: "#1e1e1e", dots: "#252526", card: "#252526", "card-glass": "rgba(37,37,38,.95)", soft: "#1b1b1c",
        ink: "#d4d4d4", muted: "#9a9a9a", line: "#3c3c3c", green: "#3794ff", "green-2": "#58a6ff",
        "green-dark": "#007acc", "on-green": "#061526", red: "#f48771", "brand-red": "#f48771", "red-soft": "rgba(244,135,113,.14)" }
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
    `${sel} :is(.bd-art,.scn,.plc) :is(.sun,.sunny,.sunny::after,.sun::after){border-radius:50% !important;}` +
    `${sel} :is(.scn,.plc) .sand{border-radius:50% 50% 0 0 / 34% 22% 0 0 !important;}` +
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
      // one scrollbar only: the pager body never scrolls while the chat (unparked) or Messages split-view is open
      `${sel} body.rc-open:not(.rc-parked){overflow:hidden !important;}` +
      `${sel} body:has(#t-messages:not([hidden])){overflow:hidden !important;}` +
      `${sel} #v-in:has(#t-messages:not([hidden])),${sel} #v-in:has(#t-messages:not([hidden])) > .pane,${sel} #t-messages:not([hidden]){height:100% !important;min-height:0 !important;padding:0 !important;max-width:none !important;}` +
      `${sel} #t-messages .dm{height:100% !important;min-height:0 !important;}` +
      `${sel} #t-messages .dm-side{height:100% !important;min-height:0 !important;overflow-y:auto !important;}` +
      `${sel} body.dm-open .dm-chat{top:0 !important;height:100% !important;}` +
      `${sel} .messages,${sel} .rc-scroll{scrollbar-width:thin;scrollbar-color:var(--green) transparent;}` +
      `${sel} .home-art{display:none !important;}` +
      `${sel} .home-inner{display:block !important;width:100% !important;max-width:none !important;padding:14px !important;border:0 !important;box-shadow:none !important;background:transparent !important;}` +
      // the Bangladesh scenery sits at the bottom of .home-inner and is sized for the window, not the narrow screen:
      // shrink it and reserve room so it never covers the text
      `${sel} .home-inner:has(>.bd-art){padding-bottom:84px !important;}` +
      `${sel} .home-inner>.bd-art{--s:72px;--x:34%;}` +
      `${sel} #t-chat .th-card{display:block !important;padding:14px 14px 80px !important;border:0 !important;box-shadow:none !important;background:transparent !important;--s:68px !important;}` +
      `${sel} #t-chat .th-me .av{width:38px !important;height:38px !important;}` +
      `${sel} #t-chat .th-h{font-size:1.55rem !important;}` +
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

  // VS Code Dark+ IDE skin: frames the page inside the editor viewport (chrome lives in vscode.js shadow DOM),
  // turns the chat message list into a line-numbered code file (React.js component or HTML file template),
  // styles your messages as code you're writing, and styles incoming messages as inline AI code completion suggestions.
  const vscodeCss = (sel, t, opts) => {
    const tpl = (opts && opts.vscodeTemplate) === "html" ? "html" : "react";
    const codeFont = 'Consolas, "Cascadia Code", "Cascadia Mono", "CRX Bangla", "TS Bengali", ui-monospace, monospace';
    const meBefore = tpl === "html" ? "    <roulet>" : "      <Roulet>";
    const meAfter = tpl === "html" ? "</roulet>" : "</Roulet>";
    const meColor = "#d4d4d4";
    const mePreColor = "#dcdcaa";
    const themBefore = tpl === "html" ? "    <copilot>" : "      <Copilot>";
    const themAfter = tpl === "html" ? "</copilot>" : "</Copilot>";
    const themTagColor = "#4ec9b0";
    const sysBefore = tpl === "html" ? "    <!-- " : "      // ";
    const startLn = tpl === "html" ? 9 : 8;

    return (
      `${sel}{--radius:2px;--shadow:none;--shadow-big:0 4px 16px rgba(0,0,0,.45);--vsc-side-w:220px;--vsc-rside-w:0px;background:#1e1e1e !important;overflow:hidden !important;}` +
      `${sel}[data-crx-vsc-side="0"]{--vsc-side-w:0px;}` +
      `${sel}[data-crx-vsc-rside="1"]{--vsc-rside-w:248px;}` +
      `${sel} body{position:fixed !important;top:92px !important;left:calc(48px + var(--vsc-side-w)) !important;right:var(--vsc-rside-w) !important;bottom:22px !important;` +
      `width:auto !important;height:auto !important;min-height:0 !important;margin:0 !important;overflow-x:hidden !important;overflow-y:auto !important;` +
      `background:#1e1e1e !important;contain:layout;font-family:${codeFont};scrollbar-width:thin;scrollbar-color:#424242 #1e1e1e;}` +
      `${sel} body.rc-open:not(.rc-parked){overflow:hidden !important;}` +
      `${sel} body:has(#t-messages:not([hidden])){overflow:hidden !important;}` +
      `@media (max-width:960px){${sel} body{left:48px !important;}}` +
      `@media (max-width:760px){${sel} body{right:0 !important;}}` +
      `@media (max-width:640px){${sel} body{left:0 !important;}}` +
      // When viewing Messages on desktop (>960px), dock .dm-side into the VS Code left sidebar slot (left:48px, width:220px)
      // instead of showing an extra column beside EXPLORER; .dm-chat takes the full editor viewport below .ed-head (57px).
      `@media (min-width:961px){` +
        `${sel}[data-crx-vsc-dm] body{top:35px !important;left:48px !important;}` +
        `${sel}[data-crx-vsc-dm] #t-messages .dm{grid-template-columns:220px minmax(0,1fr) !important;gap:0 !important;}` +
        `${sel}[data-crx-vsc-dm][data-crx-vsc-side="0"] #t-messages .dm{grid-template-columns:minmax(0,1fr) !important;}` +
        `${sel}[data-crx-vsc-dm][data-crx-vsc-side="0"] #t-messages .dm-side{display:none !important;}` +
        `${sel}[data-crx-vsc-dm] #t-messages .dm-side{padding:6px 8px 10px !important;border-right:1px solid #1e1e1e !important;}` +
        `${sel}[data-crx-vsc-dm] #t-messages .dm-side .tab-top{height:29px !important;margin:0 4px 6px !important;}` +
        `${sel}[data-crx-vsc-dm] #t-messages .dm-chat,${sel}[data-crx-vsc-dm] #t-messages .dm-none{box-sizing:border-box !important;padding-top:57px !important;}` +
      `}` +
      // Fit site screens inside editor viewport & hide logged-in left nav rail (moved into VS Code Activity Bar)
      `${sel} #v-in > .nav{display:none !important;}` +
      `${sel} #v-in{grid-template-columns:minmax(0,1fr) !important;padding-left:0 !important;}` +
      `${sel} #v-in > .pane{margin-left:0 !important;width:100% !important;max-width:none !important;}` +
      // Fit Messages/DM split view (#t-messages / .dm / .dm-chat) inside the fixed editor body (top:92px, bottom:22px)
      // so .dm-foot (the reply composer) is never pushed 114px below the viewport by the site's height:100vh rule.
      `${sel} #v-in:has(#t-messages:not([hidden])),${sel} #v-in:has(#t-messages:not([hidden])) > .pane,${sel} #t-messages:not([hidden]){height:100% !important;min-height:0 !important;padding:0 !important;max-width:none !important;}` +
      `${sel} #t-messages .dm{height:100% !important;min-height:0 !important;background:#1e1e1e !important;}` +
      // Messages left sidebar (.dm-side) -> VS Code Dark+ Threads panel
      `${sel} #t-messages .dm-side{height:100% !important;min-height:0 !important;overflow-y:auto !important;background:#252526 !important;background-image:none !important;border-right:1px solid #1e1e1e !important;box-shadow:none !important;padding:12px 10px !important;font-family:"Segoe UI",system-ui,-apple-system,sans-serif !important;scrollbar-width:thin;scrollbar-color:#424242 #252526;}` +
      `${sel} #t-messages .dm-side .tab-top{margin:0 4px 8px !important;align-items:center !important;}` +
      `${sel} #t-messages .dm-side .tab-h{font-family:"Segoe UI",system-ui,sans-serif !important;font-size:11px !important;font-weight:700 !important;letter-spacing:.06em !important;text-transform:uppercase !important;color:#bbbbbb !important;margin:0 !important;}` +
      `${sel} #dm-new{height:26px !important;min-height:0 !important;padding:0 10px !important;border-radius:2px !important;background:#0e639c !important;border:1px solid #1177bb !important;color:#ffffff !important;font-family:"Segoe UI",system-ui,sans-serif !important;font-size:12px !important;font-weight:500 !important;box-shadow:none !important;gap:4px !important;}` +
      `${sel} #dm-new:hover{background:#1177bb !important;box-shadow:none !important;}` +
      `${sel} #dm-new .ic{width:13px !important;height:13px !important;}` +
      `${sel} #t-messages p.dm-who{margin:0 4px 10px !important;font-size:11.5px !important;line-height:1.4 !important;color:#858585 !important;}` +
      `${sel} #t-messages .dm-side .push-card,${sel} #t-messages .dm-side .keep-card{background:#2d2d2d !important;border:1px solid #3c3c3c !important;border-left:3px solid #007acc !important;border-radius:2px !important;box-shadow:none !important;font-size:12px !important;}` +
      `${sel} #t-messages .dm-rows,${sel} #t-messages .dm-rows.card{background:transparent !important;border:0 !important;box-shadow:none !important;border-radius:0 !important;padding:0 !important;}` +
      // Render DM thread rows (#dm-rows) as authentic VS Code Explorer file tree items (e.g. <> Topu.html / ⚛ Topu.jsx)
      `${sel} #t-messages #dm-rows::before{content:"\u25BE ${tpl === "html" ? "pages" : "threads"}";display:flex;align-items:center;height:22px;padding:0 8px;font-size:12.5px;color:#cccccc;font-family:"Segoe UI",system-ui,sans-serif;user-select:none;}` +
      `${sel} #t-messages .dm-row{border-radius:0 !important;padding:2px 8px 2px 22px !important;height:24px !important;min-height:24px !important;gap:6px !important;background:transparent !important;border:0 !important;box-shadow:none !important;}` +
      `${sel} #t-messages .dm-row:hover{background:#2a2d2e !important;}` +
      `${sel} #t-messages .dm-row.is-open{background:#37373d !important;color:#ffffff !important;}` +
      `${sel} #t-messages .dm-row .av,${sel} #t-messages .dm-row .ofl{width:16px !important;height:16px !important;border-radius:0 !important;background:transparent !important;font-size:0 !important;filter:none !important;opacity:1 !important;overflow:visible !important;}` +
      `${sel} #t-messages .dm-row .av :is(img,svg,.av-img){display:none !important;}` +
      `${sel} #t-messages .dm-row .av::before{content:"${tpl === "html" ? "<>" : "\\269B"}";color:${tpl === "html" ? "#e34c26" : "#61dafb"};font-size:${tpl === "html" ? "10px" : "12px"};font-weight:700;font-family:Consolas,"Cascadia Code",monospace;line-height:16px;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;}` +
      `${sel} #t-messages .dm-row .av > :not(img):not(svg):not(.av-img){width:6px !important;height:6px !important;right:-2px !important;bottom:0 !important;border-width:1px !important;}` +
      `${sel} #t-messages .dm-row-main{flex-direction:row !important;align-items:center !important;justify-content:space-between !important;gap:4px !important;}` +
      `${sel} #t-messages .dm-row-top{flex:1 !important;min-width:0 !important;}` +
      `${sel} #t-messages .dm-row-bot{flex:none !important;}` +
      `${sel} #t-messages .dm-row-time,${sel} #t-messages .dm-row-text{display:none !important;}` +
      `${sel} #t-messages .dm-row-name{font-family:"Segoe UI",system-ui,sans-serif !important;font-size:13px !important;font-weight:400 !important;color:#cccccc !important;}` +
      `${sel} #t-messages .dm-row.is-open .dm-row-name{color:#ffffff !important;}` +
      `${sel} #t-messages .dm-row.is-unread .dm-row-name{color:#e2c08d !important;font-weight:500 !important;}` +
      `${sel} #t-messages .dm-row-name::after{content:"${tpl === "html" ? ".html" : ".jsx"}";color:#858585;font-size:12px;}` +
      `${sel} #t-messages .dm-unread{background:#007acc !important;color:#ffffff !important;border-radius:10px !important;font-size:10px !important;min-width:16px !important;height:16px !important;padding:0 5px !important;}` +
      `${sel} #t-messages .of-old{min-height:30px !important;margin-top:10px !important;padding:4px 8px !important;border-radius:2px !important;font-size:11.5px !important;font-weight:500 !important;color:#858585 !important;justify-content:flex-start !important;}` +
      `${sel} #t-messages .of-old:hover{background:#2a2d2e !important;color:#cccccc !important;}` +
      // Messages right pane (.dm-chat / .dm-none) -> flat VS Code Dark+ editor thread
      `${sel} #t-messages .dm-none,${sel} #t-messages .dm-chat,${sel} body.dm-open .dm-chat{background:#1e1e1e !important;background-image:none !important;border:0 !important;border-radius:0 !important;box-shadow:none !important;min-height:0 !important;padding:0 !important;}` +
      `${sel} body.dm-open .dm-chat{top:0 !important;height:100% !important;}` +
      `${sel} #t-messages .dm-chat > *{width:100% !important;max-width:none !important;margin-left:0 !important;margin-right:0 !important;}` +
      `${sel} #t-messages .dm-head{background:#252526 !important;border:0 !important;border-bottom:1px solid #2b2b2b !important;border-radius:0 !important;box-shadow:none !important;margin:0 !important;padding:7px 14px !important;gap:9px !important;}` +
      `${sel} #t-messages .dm-head .av,${sel} #t-messages .dm-head .ofl{width:26px !important;height:26px !important;border-radius:3px !important;font-size:11.5px !important;filter:grayscale(.75) contrast(1.05);opacity:.9;}` +
      `${sel} #t-messages .dm-who h2{font-family:"Segoe UI",system-ui,sans-serif !important;font-size:13px !important;font-weight:600 !important;color:#cccccc !important;}` +
      `${sel} #t-messages .dm-status{font-family:${codeFont} !important;font-size:11px !important;color:#858585 !important;}` +
      `${sel} #t-messages .dm-status.is-on{color:#4ec9b0 !important;font-weight:500 !important;}` +
      `${sel} #t-messages .dm-head .icon-btn{width:28px !important;height:28px !important;border-radius:2px !important;color:#9a9a9a !important;}` +
      `${sel} #t-messages .dm-head .icon-btn:hover{background:#ffffff14 !important;color:#ffffff !important;}` +
      `${sel} #t-messages .dm-share{margin:0 !important;padding:7px 14px !important;border-radius:0 !important;background:#252526 !important;border-bottom:1px solid #2b2b2b !important;box-shadow:none !important;font-size:12px !important;}` +
      `${sel} #t-messages .dm-scroll{background:#1e1e1e !important;padding:0 0 12px !important;scrollbar-width:thin;scrollbar-color:#424242 #1e1e1e;}` +
      // DM messages (#dm-msgs) -> same line-numbered React JSX / HTML code editor stream as #rc-msgs
      `${sel} #dm-msgs{position:relative;margin:0 !important;padding:2px 18px 2px 64px !important;gap:1px !important;counter-reset:vsc-dm-ln ${startLn};font-family:${codeFont} !important;font-size:13.5px !important;line-height:1.65 !important;}` +
      `${sel} #dm-msgs > li{position:relative;align-self:stretch !important;align-items:flex-start !important;max-width:none !important;width:100% !important;margin:0 !important;padding:1px 10px !important;counter-increment:vsc-dm-ln;text-align:left !important;}` +
      `${sel} #dm-msgs > li::after{content:counter(vsc-dm-ln);position:absolute;left:-56px;top:2px;width:42px;text-align:right;color:#858585;font-size:12px;font-family:${codeFont};pointer-events:none;user-select:none;}` +
      `${sel} #dm-msgs > li:hover{background:#ffffff06 !important;}` +
      `${sel} #dm-msgs > .dm-day,${sel} #dm-msgs > .dm-note{margin:0 !important;}` +
      `${sel} #dm-msgs > .dm-day span,${sel} #dm-msgs > .dm-note span{display:inline !important;background:transparent !important;border:0 !important;border-radius:0 !important;padding:0 !important;color:#6a9955 !important;font-family:${codeFont} !important;font-size:12.5px !important;font-weight:400 !important;font-style:italic;text-align:left !important;}` +
      `${sel} #dm-msgs > .dm-day span::before,${sel} #dm-msgs > .dm-note span::before{content:"${sysBefore}";color:#6a9955;}` +
      (tpl === "html" ? `${sel} #dm-msgs > .dm-day span::after,${sel} #dm-msgs > .dm-note span::after{content:" -->";color:#6a9955;}` : "") +
      `${sel} #t-messages .dm-first{background:#252526 !important;border:1px solid #333333 !important;border-left:3px solid #007acc !important;border-radius:2px !important;color:#9a9a9a !important;font-family:${codeFont} !important;font-size:12px !important;font-weight:400 !important;margin:12px 18px 12px 64px !important;align-self:flex-start !important;}` +
      `${sel} #dm-msgs .m .bub{width:100% !important;background:transparent !important;border:0 !important;border-radius:0 !important;padding:0 36px 0 0 !important;font-family:${codeFont} !important;font-size:13.5px !important;line-height:1.65 !important;box-shadow:none !important;color:#d4d4d4 !important;}` +
      `${sel} #dm-msgs .m-me .bub{color:${meColor} !important;}` +
      `${sel} #dm-msgs .m-me .bub:not(.is-emoji):not(.is-unsent) .bub-t::before{content:"${meBefore}";color:${mePreColor};}` +
      `${sel} #dm-msgs .m-me .bub:not(.is-emoji):not(.is-unsent) .bub-t::after{content:"${meAfter}";color:${mePreColor};}` +
      `${sel} #dm-msgs .m-them .bub:not(.is-emoji):not(.is-unsent) .bub-t::before{content:"${themBefore}";color:${themTagColor};}` +
      `${sel} #dm-msgs .m-them .bub:not(.is-emoji):not(.is-unsent) .bub-t::after{content:"${themAfter}";color:${themTagColor};}` +
      `${sel} #dm-msgs .m-me .bub.is-stopped{background:transparent !important;border:0 !important;border-left:2px dashed #f48771 !important;padding-left:8px !important;color:#f48771 !important;}` +
      `${sel} #dm-msgs .m .bub.is-unsent{background:transparent !important;border:0 !important;color:#6a9955 !important;font-style:italic;}` +
      `${sel} #dm-msgs .m .bub.is-unsent::before{content:"${sysBefore}";color:#6a9955;}` +
      `${sel} #dm-msgs .m .bub.is-emoji{background:transparent !important;border:0 !important;padding:0 0 0 ${tpl === "html" ? "32px" : "46px"} !important;font-size:1.25rem !important;line-height:1.5 !important;filter:grayscale(1) contrast(1.25);opacity:.85;}` +
      `${sel} #dm-msgs .m .bub.has-q{box-shadow:none !important;}` +
      `${sel} #dm-msgs .m-them .bub-t .crx-vsc-emo{display:inline-block;font-variant-emoji:text;color:#d4d4d4 !important;filter:grayscale(1) contrast(1.35) brightness(.95);opacity:.82;font-size:1em;line-height:1;vertical-align:-0.08em;}` +
      `${sel} #dm-msgs .m .bub-meta{justify-content:flex-start !important;font-family:${codeFont} !important;font-size:11px !important;color:#6e6e6e !important;margin:0 0 2px ${tpl === "html" ? "32px" : "46px"} !important;gap:8px !important;}` +
      `${sel} #dm-msgs .m .bub-meta::before{content:"// ";color:#6a9955;opacity:.75;}` +
      `${sel} #dm-msgs .m .bub-meta.is-seen{color:#4fc1ff !important;font-weight:500 !important;}` +
      `${sel} #dm-msgs .m .bub-r{position:static !important;display:inline-flex !important;margin:1px 0 2px ${tpl === "html" ? "32px" : "46px"} !important;padding:1px 5px !important;border-radius:2px !important;background:#252526 !important;border:1px solid #3c3c3c !important;box-shadow:none !important;font-size:11px !important;filter:grayscale(1) contrast(1.1);opacity:.85;}` +
      `${sel} #dm-msgs .m .reply-btn{right:6px !important;left:auto !important;top:50% !important;transform:translateY(-50%) !important;width:24px !important;height:22px !important;border-radius:2px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#cccccc !important;box-shadow:none !important;z-index:5 !important;}` +
      `${sel} #dm-msgs .m .reply-btn:hover{background:#094771 !important;border-color:#007acc !important;color:#ffffff !important;}` +
      `${sel} .ed-btn{height:20px !important;padding:0 6px !important;border-radius:2px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#cccccc !important;font-family:"Segoe UI",system-ui,sans-serif !important;font-size:11px !important;font-weight:500 !important;gap:4px !important;box-shadow:none !important;}` +
      `${sel} .ed-btn .ic{width:11px !important;height:11px !important;}` +
      `${sel} .ed-btn:hover{background:#094771 !important;border-color:#007acc !important;color:#ffffff !important;}` +
      `${sel} #t-messages .dm-foot{background:#1e1e1e !important;border-top:1px solid #2b2b2b !important;padding:8px 14px 10px !important;margin:0 !important;}` +
      `${sel} #t-messages .dm-foot.of-foot{background:#252526 !important;border:1px solid #333333 !important;border-radius:2px !important;box-shadow:none !important;color:#9a9a9a !important;font-size:12px !important;margin:8px 14px !important;width:calc(100% - 28px) !important;}` +
      // Context menus + Friends (#t-friends) & Account (#t-me) tabs -> flat VS Code Dark+ styling
      `${sel} .menu,${sel} .pane .menu.card{background:#252526 !important;border:1px solid #454545 !important;border-radius:3px !important;box-shadow:0 4px 16px rgba(0,0,0,.6) !important;padding:4px !important;font-family:"Segoe UI",system-ui,sans-serif !important;}` +
      `${sel} :is(#t-friends,#t-me){font-family:"Segoe UI",system-ui,-apple-system,sans-serif !important;}` +
      `${sel} :is(#t-friends,#t-me) .tab-h{font-size:18px !important;font-weight:400 !important;color:#cccccc !important;}` +
      `${sel} :is(#t-friends,#t-me) .sec-h,${sel} #t-me .set-h{font-size:11px !important;font-weight:700 !important;letter-spacing:.05em !important;text-transform:uppercase !important;color:#bbbbbb !important;}` +
      `${sel} :is(#t-friends,#t-me) :is(.card,.set-box,.push-card){background:#252526 !important;background-image:none !important;border:1px solid #333333 !important;border-radius:3px !important;box-shadow:none !important;}` +
      `${sel} :is(#t-friends,#t-me) :is(.btn-primary,.btn-sm.btn-primary){background:#0e639c !important;border:1px solid #1177bb !important;border-radius:2px !important;color:#ffffff !important;box-shadow:none !important;}` +
      `${sel} :is(#t-friends,#t-me) :is(.btn-primary,.btn-sm.btn-primary):hover{background:#1177bb !important;box-shadow:none !important;}` +
      `${sel} :is(#t-friends,#t-me) .btn-ghost{background:#3a3d41 !important;border:1px solid #45494e !important;border-radius:2px !important;color:#ffffff !important;box-shadow:none !important;}` +
      `${sel} :is(#t-friends,#t-me) :is(.av,.me-av,.mp-av){border-radius:3px !important;filter:grayscale(.75) contrast(1.05);opacity:.9;}` +
      `${sel} :is(.screen,.screen-home,.gate-inner,.screen-banned){min-height:100% !important;background:#1e1e1e !important;}` +
      `${sel} .screen-chat{height:100% !important;max-width:none !important;min-height:0 !important;}` +
      `${sel} .rc{inset:0 !important;left:0 !important;height:100% !important;transform:none !important;background:#1e1e1e !important;}` +
      `${sel} :is(.rc-box,.rc-side){height:100% !important;max-height:100% !important;}` +
      `${sel} .rc-box{max-width:none !important;padding:0 !important;background:#1e1e1e !important;gap:0 !important;}` +
      `${sel} .rc-side{background:#252526 !important;border-left:1px solid #3c3c3c !important;overflow-y:auto !important;}` +
      `${sel} .home-art,${sel} #t-chat .plc{display:none !important;}` +
      // Starting page (#t-chat) -> authentic VS Code Welcome / Get Started page (adapted to .th-card/.th-me/.plc layout)
      `${sel} #t-chat{max-width:940px !important;margin:0 auto !important;padding:34px 44px 28px !important;font-family:"Segoe UI",system-ui,-apple-system,sans-serif !important;display:grid !important;grid-template-columns:minmax(320px,1.15fr) minmax(260px,.95fr) !important;column-gap:52px !important;row-gap:16px !important;align-content:start !important;}` +
      `${sel} #t-chat[hidden]{display:none !important;}` +
      `${sel} #t-chat > .th-card{grid-column:1 !important;grid-row:1 !important;display:block !important;background:transparent !important;border:0 !important;border-radius:0 !important;padding:0 !important;box-shadow:none !important;text-align:left !important;overflow:visible !important;}` +
      `${sel} #t-chat .th-me{display:flex !important;align-items:center !important;flex-wrap:wrap !important;gap:10px !important;margin:0 0 18px !important;max-width:none !important;}` +
      `${sel} #t-chat .th-me .av{width:28px !important;height:28px !important;font-size:12px !important;filter:grayscale(.65);opacity:.88;border-radius:4px !important;}` +
      `${sel} #t-chat #th-hi{flex:0 1 auto !important;margin:0 !important;font-size:24px !important;font-weight:400 !important;letter-spacing:-.01em !important;color:#cccccc !important;font-family:"Segoe UI",system-ui,sans-serif !important;}` +
      `${sel} #t-chat #tab-online{margin:0 !important;font-size:13px !important;color:#858585 !important;background:none !important;border:0 !important;padding:0 !important;}` +
      `${sel} #t-chat #tab-online b{color:#cccccc !important;font-weight:500 !important;}` +
      `${sel} #t-chat .th-h{margin:0 0 14px !important;font-size:16px !important;font-weight:400 !important;line-height:1.35 !important;color:#cccccc !important;font-family:"Segoe UI",system-ui,sans-serif !important;}` +
      `${sel} #t-chat .start-group{display:inline-flex !important;align-items:stretch !important;gap:1px !important;margin:0 0 14px !important;width:auto !important;max-width:none !important;}` +
      `${sel} #t-chat #th-go{background:#0e639c !important;color:#ffffff !important;border:1px solid #1177bb !important;border-radius:2px 0 0 2px !important;padding:7px 18px !important;height:34px !important;min-height:0 !important;font-size:13px !important;font-weight:500 !important;font-family:"Segoe UI",system-ui,sans-serif !important;box-shadow:none !important;width:auto !important;}` +
      `${sel} #t-chat #th-go:hover{background:#1177bb !important;box-shadow:none !important;}` +
      `${sel} #t-chat #th-go2{background:#0e639c !important;color:#ffffff !important;border:1px solid #1177bb !important;border-radius:0 2px 2px 0 !important;width:34px !important;height:34px !important;min-height:0 !important;padding:0 !important;box-shadow:none !important;}` +
      `${sel} #t-chat #th-go2:hover{background:#1177bb !important;}` +
      `${sel} #t-chat #th-go2 svg{width:15px !important;height:15px !important;}` +
      `${sel} #t-chat .th-anon{margin:4px 0 14px !important;padding:8px 12px !important;max-width:440px !important;background:#252526 !important;border:1px solid #2e2e2f !important;border-left:3px solid #007acc !important;border-radius:2px !important;font-size:12px !important;line-height:1.45 !important;color:#9a9a9a !important;}` +
      `${sel} #t-chat .th-anon b{color:#cccccc !important;font-weight:600 !important;}` +
      `${sel} #t-chat .th-pick{width:100% !important;max-width:440px !important;padding:8px 10px !important;margin:0 !important;background:#252526 !important;border:1px solid #2e2e2f !important;border-radius:3px !important;color:#cccccc !important;font-size:12.5px !important;text-align:left !important;}` +
      `${sel} #t-chat .th-pick:hover{background:#2a2d2e !important;border-color:#3c3c3c !important;}` +
      `${sel} #t-chat .th-ch{color:#3794ff !important;font-weight:500 !important;}` +
      // Right column -> VS Code Walkthrough card (#th-two) aligned at top beside Start
      `${sel} #t-chat > .th-two{grid-column:2 !important;grid-row:1 !important;align-self:start !important;margin-top:46px !important;display:block !important;background:#252526 !important;border:1px solid #2e2e2f !important;border-left:3px solid #007acc !important;border-radius:4px !important;padding:16px 18px !important;box-shadow:none !important;font-size:12.5px !important;line-height:1.55 !important;color:#9a9a9a !important;}` +
      `${sel} #t-chat > .th-two::before{content:"Walkthroughs";display:block;font-size:14px;font-weight:500;color:#cccccc;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #333333;}` +
      `${sel} #t-chat > .th-two b{color:#cccccc !important;font-weight:600 !important;}` +
      `${sel} #t-chat #th-two-ok{margin-top:12px !important;background:#3a3d41 !important;color:#ffffff !important;border:1px solid #45494e !important;border-radius:2px !important;padding:4px 12px !important;height:28px !important;min-height:0 !important;font-size:12px !important;}` +
      `${sel} #t-chat #th-two-ok:hover{background:#45494e !important;}` +
      // Recent / Your friends (#th-fr, works whether inside .th-card or direct child of #t-chat)
      `${sel} #t-chat .th-fr{grid-column:1 / -1 !important;max-width:none !important;margin-top:20px !important;padding-top:16px !important;border-top:1px solid #2b2b2b !important;}` +
      `${sel} #t-chat .th-fr-h{margin:0 0 10px !important;}` +
      `${sel} #t-chat .th-fr-h .sec-h{font-size:15px !important;font-weight:400 !important;color:#cccccc !important;font-family:"Segoe UI",system-ui,sans-serif !important;}` +
      `${sel} #t-chat #th-all{color:#3794ff !important;font-size:12.5px !important;}` +
      `${sel} #t-chat .th-list{display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;gap:8px !important;padding:0 !important;}` +
      `${sel} #t-chat .th-list > li{background:#252526 !important;border:1px solid #2e2e2f !important;border-radius:3px !important;padding:0 !important;}` +
      `${sel} #t-chat .th-list > li:hover{background:#2a2d2e !important;border-color:#007acc !important;}` +
      `${sel} #t-chat .th-list .th-f{width:auto !important;display:inline-flex !important;flex-direction:row !important;align-items:center !important;gap:8px !important;padding:6px 12px !important;font-size:12.5px !important;color:#cccccc !important;}` +
      `${sel} #t-chat .th-list :is(.av,img,svg){width:22px !important;height:22px !important;filter:saturate(.65);}` +
      `${sel} #in-foot{max-width:940px !important;margin:12px auto 0 !important;padding:12px 44px 20px !important;border-top:1px solid #2b2b2b !important;font-size:11.5px !important;color:#6e6e6e !important;text-align:left !important;}` +
      `${sel} #in-foot a{color:#858585 !important;}` +
      `${sel} #in-foot a:hover{color:#3794ff !important;}` +
      `@media (max-width:860px){${sel} #t-chat{grid-template-columns:1fr !important;padding:20px !important;}${sel} #t-chat > .th-two{grid-column:1 !important;grid-row:auto !important;margin-top:8px !important;}}` +
      // Hide .chat-head visually in VS Code (all its data is shown in the VS Code top title bar),
      // while keeping #rc-menu-list visible when opened from the title bar "..." button.
      `${sel} #rc .chat-head{height:0 !important;min-height:0 !important;padding:0 !important;margin:0 !important;border:0 !important;background:transparent !important;box-shadow:none !important;overflow:visible !important;}` +
      `${sel} #rc .chat-head > :is(.logo,.head-text),${sel} #rc .chat-head :is(#fr-ring,#fr-tip,#rc-set,#rc-menu){display:none !important;}` +
      `${sel} #rc .chat-head .menu-wrap{position:absolute !important;top:6px !important;right:12px !important;z-index:50 !important;}` +
      // Syntax-highlighted Prettier code header & footer injected by vscode.js (#crx-vsc-top / #crx-vsc-bot)
      `.crx-vsc-code{display:none;}` +
      `${sel} .crx-vsc-code{display:block;font-family:${codeFont} !important;font-size:13.5px !important;line-height:1.65 !important;color:#d4d4d4;padding:0 18px 0 0;user-select:none;}` +
      `${sel} .crx-vsc-code[hidden]{display:none !important;}` +
      `${sel} #crx-vsc-top,${sel} #crx-vsc-dm-top{padding-top:10px;}` +
      `${sel} #crx-vsc-bot,${sel} #crx-vsc-dm-bot{padding-bottom:10px;}` +
      `${sel} .vsc-ln-row{display:flex;white-space:pre;}` +
      `${sel} .vsc-ln-row:hover{background:#ffffff06;}` +
      `${sel} .vsc-ln-num{width:56px;padding-right:18px;text-align:right;color:#858585;font-size:12px;flex:none;}` +
      `${sel} .vsc-ln-code{flex:1;min-width:0;}` +
      `${sel} .vsc-kw{color:#569cd6;}` +
      `${sel} .vsc-ctrl{color:#c586c0;}` +
      `${sel} .vsc-fn{color:#dcdcaa;}` +
      `${sel} .vsc-ty{color:#4ec9b0;}` +
      `${sel} .vsc-var{color:#9cdcfe;}` +
      `${sel} .vsc-str{color:#ce9178;}` +
      `${sel} .vsc-punc{color:#808080;}` +
      `${sel} .vsc-b1{color:#ffd700;}` +
      `${sel} .vsc-b2{color:#da70d6;}` +
      `${sel} .vsc-b3{color:#179fff;}` +
      `${sel} .vsc-cm{color:#6a9955;font-style:italic;}` +
      // Code editor message stream with line-number gutter
      `${sel} #rc-msgs,${sel} .messages,${sel} .rc-scroll{background:#1e1e1e !important;scrollbar-width:thin;scrollbar-color:#424242 #1e1e1e;}` +
      `${sel} #rc-msgs{position:relative;padding:2px 18px 2px 64px !important;gap:1px !important;counter-reset:vsc-ln ${startLn};font-family:${codeFont} !important;font-size:13.5px !important;line-height:1.65 !important;}` +
      // Gutter line + per-message line number
      `${sel} #rc-msgs > .msg{position:relative;align-self:stretch !important;max-width:none !important;width:100% !important;margin:0 !important;padding:2px 10px !important;border-radius:0 !important;border:0 !important;box-shadow:none !important;counter-increment:vsc-ln;text-align:left !important;}` +
      `${sel} #rc-msgs > .msg::after{content:counter(vsc-ln);position:absolute;left:-56px;top:2px;width:42px;text-align:right;color:#858585;font-size:12px;font-family:${codeFont};pointer-events:none;user-select:none;}` +
      `${sel} #rc-msgs > .msg:hover{background:#ffffff06 !important;}` +
      `${sel} #rc-msgs > .msg[data-id]:hover{padding-right:46px !important;}` +
      // Reply to specific message -> VS Code inline hover action, quote reference, and peek reply bar
      `${sel} #rc-msgs > .msg .reply-btn{right:8px !important;left:auto !important;top:50% !important;transform:translateY(-50%) !important;width:26px !important;height:22px !important;border-radius:2px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#cccccc !important;box-shadow:none !important;z-index:5 !important;}` +
      `${sel} #rc-msgs > .msg .reply-btn::before{inset:-4px !important;}` +
      `${sel} #rc-msgs > .msg .reply-btn:hover{background:#094771 !important;border-color:#007acc !important;color:#ffffff !important;}` +
      `${sel} #rc-msgs > .msg .reply-btn svg{width:14px !important;height:14px !important;}` +
      `${sel} #rc-msgs > .msg .quote,${sel} #rc-msgs > .msg-me .quote{margin:2px 0 4px 14px !important;padding:3px 8px !important;border-radius:2px !important;background:#252526 !important;border:1px solid #2e2e2f !important;border-left:2px solid #569cd6 !important;color:#9a9a9a !important;font-family:${codeFont} !important;font-size:11.5px !important;line-height:1.35 !important;}` +
      `${sel} #rc-msgs > .msg .quote:hover{border-color:#3c3c3c !important;border-left-color:#3794ff !important;}` +
      `${sel} #rc-msgs > .msg .quote b,${sel} #rc-msgs > .msg-me .quote b{color:#569cd6 !important;font-size:11px !important;font-weight:600 !important;}` +
      `${sel} #rc-msgs > .msg .quote b::before{content:"// \u21B3 ";color:#6a9955;font-weight:400;}` +
      `${sel} #rc-msgs > .msg .quote span{color:#9a9a9a !important;font-style:italic;}` +
      // Replied-to bubble (.rq-cap + .rq-b) -> clean VS Code inline code-comment reference (no rounded overlap bubble)
      `${sel} .rq-cap{margin:4px 0 0 38px !important;padding:0 !important;font-family:${codeFont} !important;font-size:11px !important;line-height:1.4 !important;color:#6a9955 !important;font-style:italic;gap:4px !important;}` +
      `${sel} .rq-cap::before{content:"// ";color:#6a9955;}` +
      `${sel} .rq-cap .ic{width:11px !important;height:11px !important;color:#6a9955 !important;opacity:.85;}` +
      `${sel} .rq-b,${sel} .m .rq-b{margin:1px 0 2px 38px !important;padding:1px 8px !important;max-width:calc(100% - 56px) !important;border-radius:0 !important;background:transparent !important;border:0 !important;border-left:2px solid #404040 !important;color:#858585 !important;font-family:${codeFont} !important;font-size:12px !important;line-height:1.4 !important;font-style:italic;box-shadow:none !important;}` +
      `${sel} .rq-b:hover,${sel} .m .rq-b:hover{background:#ffffff06 !important;border-left-color:#569cd6 !important;color:#cccccc !important;}` +
      `${sel} .dm-reply{margin:0 !important;padding:6px 12px 6px 16px !important;border-radius:0 !important;background:#252526 !important;border-top:1px solid #2b2b2b !important;border-left:3px solid #007acc !important;box-shadow:none !important;font-family:${codeFont} !important;}` +
      `${sel} .reply-bar{margin:0 !important;padding:6px 12px 6px 16px !important;border-radius:0 !important;background:#252526 !important;border-top:1px solid #2b2b2b !important;border-left:3px solid #007acc !important;box-shadow:none !important;font-family:${codeFont} !important;}` +
      `${sel} .reply-bar b{color:#569cd6 !important;font-size:11px !important;font-weight:600 !important;}` +
      `${sel} .reply-bar b::before{content:"// @reply ";color:#6a9955;font-weight:400;}` +
      `${sel} .reply-bar span{color:#9a9a9a !important;font-size:12px !important;font-style:italic;}` +
      `${sel} .reply-bar button{width:22px !important;height:22px !important;border-radius:2px !important;background:transparent !important;color:#858585 !important;font-size:15px !important;}` +
      `${sel} .reply-bar button:hover{background:#ffffff18 !important;color:#ffffff !important;}` +
      `${sel} .react-bar,${sel} .react-bar:has(.bar-un){flex-direction:row !important;flex-wrap:nowrap !important;align-items:center !important;width:max-content !important;max-width:calc(100% - 20px) !important;padding:3px 4px !important;gap:3px !important;border-radius:3px !important;background:#252526 !important;border:1px solid #454545 !important;box-shadow:0 4px 16px rgba(0,0,0,.6) !important;animation:none !important;}` +
      `${sel} .react-bar:has(.bar-un){left:64px !important;right:auto !important;}` +
      `${sel} .react-bar button{flex:none !important;width:28px !important;height:26px !important;min-width:0 !important;padding:0 !important;border-radius:2px !important;border:1px solid #3c3c3c !important;background:#2d2d2d !important;color:#cccccc !important;font-size:14px !important;line-height:1 !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;filter:grayscale(1) brightness(1.05) contrast(1.15);opacity:.8;animation:none !important;transition:background .1s ease,border-color .1s ease,opacity .1s ease !important;}` +
      `${sel} .react-bar button:hover{transform:none !important;animation:none !important;background:#094771 !important;border-color:#007acc !important;filter:grayscale(.75) brightness(1.25);opacity:1;}` +
      `${sel} .react-bar button.on{background:#094771 !important;border-color:#3794ff !important;filter:grayscale(.5) brightness(1.2);opacity:1;}` +
      `${sel} .react-bar :is(.bar-reply,.bar-more,button:has(svg)){border-radius:2px !important;border:1px solid #3c3c3c !important;background:#2d2d2d !important;color:#9a9a9a !important;box-shadow:none !important;filter:none !important;opacity:1 !important;}` +
      `${sel} .react-bar .bar-reply{margin-left:3px !important;}` +
      `${sel} .react-bar :is(.bar-reply,.bar-more,button:has(svg)):hover{background:#094771 !important;border-color:#007acc !important;color:#ffffff !important;}` +
      `${sel} .react-bar :is(.bar-reply,.bar-more,button:has(svg)) svg{width:14px !important;height:14px !important;}` +
      `${sel} .react-bar .bar-un{width:auto !important;min-width:0 !important;height:26px !important;padding:0 8px !important;margin:0 0 0 3px !important;border:1px solid #3c3c3c !important;border-radius:2px !important;background:#2d2d2d !important;color:#f48771 !important;font-family:"Segoe UI",system-ui,sans-serif !important;font-size:11.5px !important;font-weight:500 !important;gap:4px !important;white-space:nowrap !important;filter:none !important;opacity:1 !important;}` +
      `${sel} .react-bar .bar-un:hover{background:rgba(244,135,113,.16) !important;border-color:#f48771 !important;color:#f48771 !important;}` +
      `${sel} #rc-msgs > .msg.has-react{margin-bottom:0 !important;}` +
      `${sel} #rc-msgs > .msg .reacts{position:static !important;display:inline-flex !important;margin-left:8px !important;padding:1px 5px !important;border-radius:2px !important;background:#252526 !important;border:1px solid #3c3c3c !important;box-shadow:none !important;font-size:11px !important;vertical-align:middle;filter:grayscale(1) contrast(1.1);opacity:.82;animation:none !important;}` +
      // Your messages (.msg-me): code lines you are actively writing (override extraCss green bubble)
      `${sel} #rc-msgs > .msg-me:not(.is-failed):not(.is-stopped){background:transparent !important;color:${meColor} !important;}` +
      `${sel} #rc-msgs > .msg-me:not(.is-emoji):not(.is-gone) .txt{color:${meColor} !important;font-family:${codeFont} !important;}` +
      `${sel} #rc-msgs > .msg-me:not(.is-emoji):not(.is-gone) .txt::before{content:"${meBefore}";color:${mePreColor};}` +
      `${sel} #rc-msgs > .msg-me:not(.is-emoji):not(.is-gone) .txt::after{content:"${meAfter}";color:${mePreColor};}` +
      `${sel} #rc-msgs > .msg-me .tick{color:#858585 !important;opacity:.85;font-size:11px;margin-left:6px;}` +
      `${sel} #rc-msgs > .msg-me .tick.seen{color:#4fc1ff !important;opacity:1;font-weight:700;}` +
      `${sel} #rc-msgs > .msg-me.crx-last-me .tick::after{content:" sent";font-style:italic;font-weight:400;color:#858585;}` +
      `${sel} #rc-msgs > .msg-me.crx-last-me .tick.seen::after{content:" seen";font-style:italic;font-weight:600;color:#4fc1ff;}` +
      // Incoming messages (.msg-them): clean normal code line (<Strong> / <strong>)
      `${sel} #rc-msgs > .msg-them{background:transparent !important;border:0 !important;color:#d4d4d4 !important;}` +
      `${sel} #rc-msgs > .msg-them:not(.is-emoji):not(.is-gone) .txt{color:#d4d4d4 !important;font-style:normal !important;font-family:${codeFont} !important;}` +
      `${sel} #rc-msgs > .msg-them:not(.is-emoji):not(.is-gone) .txt::before{content:"${themBefore}";color:${themTagColor};opacity:1;font-style:normal;}` +
      `${sel} #rc-msgs > .msg-them:not(.is-emoji):not(.is-gone) .txt::after{content:"${themAfter}";color:${themTagColor};opacity:1;font-style:normal;}` +
      // System messages: VS Code comments (// in React, <!-- in HTML)
      `${sel} #rc-msgs > .msg-system{background:transparent !important;color:#6a9955 !important;font-style:italic;font-size:12.5px !important;}` +
      `${sel} #rc-msgs > .msg-system::before{content:"${sysBefore}";color:#6a9955;}` +
      // Emoji messages stay discreet & single-color monochrome inside VS Code disguise
      `${sel} #rc-msgs > .msg.is-emoji:is(.msg-me,.msg-them){font-size:1.25rem !important;line-height:1.5 !important;}` +
      `${sel} #rc-msgs > .msg-them.is-emoji .txt,${sel} #rc-msgs > .msg-them .crx-vsc-emo{display:inline-block;font-variant-emoji:text;color:#d4d4d4 !important;filter:grayscale(1) contrast(1.35) brightness(.95);opacity:.82;font-size:.95em;line-height:1;vertical-align:-0.08em;}` +
      `${sel} #rc-msgs > .msg-them.is-emoji .crx-vsc-emo{font-size:1em;}` +
      // Typing indicator -> Copilot generating inline completion
      `${sel} .typing{padding-left:64px !important;font-family:${codeFont} !important;font-size:12.5px !important;color:#858585 !important;}` +
      `${sel} .typing em{color:#3794ff !important;font-style:italic;}` +
      // Composer -> active editor input line
      `${sel} .composer,${sel} .rc-foot{background:#252526 !important;border-top:1px solid #2b2b2b !important;padding:8px 14px !important;margin:0 !important;border-radius:0 !important;align-items:center !important;}` +
      `${sel} :is(.composer,.dm-form) .dm-field{position:relative !important;display:flex !important;align-items:center !important;flex:1 !important;}` +
      `${sel} :is(.composer,.dm-form) .dm-emo{position:absolute !important;left:6px !important;top:50% !important;bottom:auto !important;transform:translateY(-50%) !important;width:26px !important;height:26px !important;min-height:0 !important;padding:0 !important;display:grid !important;place-items:center !important;color:#858585 !important;background:transparent !important;border:0 !important;}` +
      `${sel} :is(.composer,.dm-form) .dm-emo:hover{color:#cccccc !important;}` +
      `${sel} :is(.composer,.dm-form) .dm-emo svg{width:17px !important;height:17px !important;}` +
      `${sel} .dm-foot .dm-form{align-items:center !important;padding:6px 8px !important;border-radius:3px !important;background:#252526 !important;border:1px solid #3c3c3c !important;box-shadow:none !important;}` +
      `${sel} .dm-send{width:34px !important;height:34px !important;border-radius:2px !important;background:#0e639c !important;color:#ffffff !important;border:1px solid #1177bb !important;box-shadow:none !important;}` +
      `${sel} .dm-send:hover:not(:disabled){background:#1177bb !important;box-shadow:none !important;}` +
      `${sel} .dm-send:disabled{background:#2d2d2d !important;border-color:#3c3c3c !important;color:#6e6e6e !important;opacity:1 !important;}` +
      `${sel} .next-btn{background:#3a3d41 !important;color:#ffffff !important;border:1px solid #45494e !important;border-radius:2px !important;height:34px !important;min-height:0 !important;padding:0 14px !important;font-family:"Segoe UI",system-ui,sans-serif !important;font-size:12.5px !important;font-weight:500 !important;box-shadow:none !important;}` +
      `${sel} .next-btn:hover:not(:disabled){background:#45494e !important;border-color:#007acc !important;box-shadow:none !important;}` +
      `${sel} :is(#rc-text,#dm-text){background:#1e1e1e !important;color:#d4d4d4 !important;border:1px solid #3c3c3c !important;border-radius:2px !important;font-family:${codeFont} !important;font-size:13.5px !important;caret-color:#aeafad;padding:7px 10px 7px 38px !important;min-height:34px !important;}` +
      `${sel} :is(#rc-text,#dm-text):focus{border-color:#007acc !important;box-shadow:0 0 0 1px #007acc !important;}` +
      `${sel} .send{background:#0e639c !important;color:#ffffff !important;border-radius:2px !important;border:1px solid #1177bb !important;font-family:"Segoe UI",system-ui,sans-serif !important;height:34px !important;min-height:0 !important;box-shadow:none !important;}` +
      `${sel} .send:hover{background:#1177bb !important;box-shadow:none !important;}` +
      // Friend prompt strip (#fr-strip: "Enjoying this chat? / Add friend") -> VS Code Editor Notification / Info Banner
      `${sel} #fr-strip:not([hidden]){margin:6px 48px 4px 12px !important;padding:6px 8px 6px 10px !important;gap:10px !important;background:#252526 !important;border:1px solid #3c3c3c !important;border-left:3px solid #007acc !important;border-radius:2px !important;box-shadow:0 2px 8px rgba(0,0,0,.45) !important;animation:none !important;font-family:"Segoe UI",system-ui,-apple-system,sans-serif !important;}` +
      `${sel} #fr-strip .fr-strip-ic{width:26px !important;height:26px !important;border-radius:2px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#3794ff !important;}` +
      `${sel} #fr-strip .fr-strip-ic svg{width:15px !important;height:15px !important;}` +
      `${sel} #fr-strip p{margin:0 !important;font-family:"Segoe UI",system-ui,-apple-system,sans-serif !important;font-size:11.5px !important;line-height:1.35 !important;color:#9a9a9a !important;}` +
      `${sel} #fr-strip #fr-strip-t{font-size:0 !important;line-height:0 !important;}` +
      `${sel} #fr-strip #fr-strip-t::after{content:"Add collaborator to workspace?";display:block;font-size:12.5px;line-height:1.35;font-weight:600;color:#cccccc;}` +
      `${sel} #fr-strip #fr-strip-s{font-size:0 !important;line-height:0 !important;}` +
      `${sel} #fr-strip #fr-strip-s::after{content:"Profiles sync only when both contributors approve.";display:block;font-size:11.5px;line-height:1.35;color:#9a9a9a;}` +
      `${sel} #fr-strip .btn{height:26px !important;min-height:0 !important;padding:0 11px !important;border-radius:2px !important;background:#0e639c !important;color:#ffffff !important;border:1px solid #1177bb !important;font-family:"Segoe UI",system-ui,-apple-system,sans-serif !important;font-size:0 !important;font-weight:500 !important;box-shadow:none !important;}` +
      `${sel} #fr-strip #fr-strip-go::after{content:"Add Collaborator";font-size:12px;font-weight:500;line-height:1;color:#ffffff;}` +
      `${sel} #fr-strip .btn:hover{background:#1177bb !important;border-color:#1177bb !important;box-shadow:none !important;}` +
      `${sel} #fr-strip .fr-strip-x{width:24px !important;height:24px !important;min-height:0 !important;margin:0 !important;padding:0 !important;border-radius:2px !important;background:transparent !important;color:#858585 !important;}` +
      `${sel} #fr-strip .fr-strip-x:hover{background:#ffffff14 !important;color:#ffffff !important;}` +
      `${sel} #fr-strip .fr-strip-x svg{width:14px !important;height:14px !important;}` +
      // Starter suggestions (#rc-start & .it-starter) -> compact VS Code Quick Fix / IntelliSense snippet items
      `${sel} #rc-start{margin:4px 18px 10px 64px !important;padding:7px 10px !important;background:#252526 !important;border:1px solid #3c3c3c !important;border-left:3px solid #007acc !important;border-radius:3px !important;text-align:left !important;max-width:720px !important;}` +
      `${sel} #rc-start > p{margin:0 0 6px !important;font-family:${codeFont} !important;font-size:11px !important;color:#858585 !important;text-align:left !important;}` +
      `${sel} #rc-start > p::before{content:"// ";color:#6a9955;}` +
      `${sel} #rc-start-l{display:flex !important;flex-wrap:wrap !important;gap:4px !important;justify-content:flex-start !important;}` +
      `${sel} #rc-start-l button,${sel} .it-starter{min-height:0 !important;height:auto !important;border-radius:2px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#cccccc !important;padding:3px 8px !important;font-family:${codeFont} !important;font-size:11.5px !important;line-height:1.3 !important;font-weight:400 !important;text-align:left !important;box-shadow:none !important;}` +
      `${sel} #rc-start-l button::before,${sel} .it-starter::before{content:"\u203A ";color:#75beff;font-weight:700;}` +
      `${sel} #rc-start-l button:hover,${sel} .it-starter:hover{background:#094771 !important;border-color:#007acc !important;color:#ffffff !important;box-shadow:none !important;}` +
      `${sel} .msg-it{background:#252526 !important;border:1px solid #3c3c3c !important;border-left:3px solid #007acc !important;border-radius:3px !important;text-align:left !important;align-self:stretch !important;max-width:none !important;}` +
      // End-of-chat card (#rc-end) -> compact VS Code Notification / Action Panel
      `${sel} #rc-end{margin:8px 18px 14px 64px !important;padding:10px 14px 12px !important;background:#252526 !important;border:1px solid #454545 !important;border-left:3px solid #007acc !important;border-radius:3px !important;box-shadow:0 4px 16px rgba(0,0,0,.45) !important;text-align:left !important;max-width:440px !important;font-family:"Segoe UI",system-ui,sans-serif !important;font-size:12px !important;color:#cccccc !important;}` +
      `${sel} #rc-end .again{padding-bottom:8px !important;margin-bottom:8px !important;border-bottom:1px solid #333333 !important;text-align:left !important;}` +
      `${sel} #rc-end .again-note,${sel} #rc-end .rc-end-met{margin:5px 0 0 !important;font-size:11.5px !important;color:#858585 !important;line-height:1.4 !important;text-align:left !important;}` +
      `${sel} #rc-end #rc-end-h{margin:0 0 8px !important;font-size:12.5px !important;font-weight:500 !important;color:#cccccc !important;text-align:left !important;}` +
      `${sel} #rc-end .rc-rate{display:flex !important;gap:6px !important;margin:0 0 10px !important;justify-content:flex-start !important;}` +
      `${sel} #rc-end .rc-rate button{flex:0 0 auto !important;flex-direction:row !important;display:inline-flex !important;align-items:center !important;gap:5px !important;height:26px !important;min-height:0 !important;padding:0 10px !important;border-radius:2px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#cccccc !important;font-size:11.5px !important;font-weight:400 !important;box-shadow:none !important;}` +
      `${sel} #rc-end .rc-rate button span{font-size:13px !important;line-height:1 !important;filter:grayscale(1) contrast(1.2);opacity:.82;}` +
      `${sel} #rc-end .rc-rate button:hover,${sel} #rc-end .rc-rate button[aria-pressed="true"]{background:#094771 !important;border-color:#007acc !important;color:#ffffff !important;}` +
      `${sel} #rc-end .row{display:flex !important;flex-wrap:wrap !important;gap:6px !important;margin:0 0 8px !important;justify-content:flex-start !important;}` +
      `${sel} #rc-end .btn{width:auto !important;flex:0 0 auto !important;display:inline-flex !important;align-items:center !important;gap:6px !important;height:28px !important;min-height:0 !important;padding:0 12px !important;margin:0 !important;border-radius:2px !important;background:#3a3d41 !important;color:#ffffff !important;border:1px solid #45494e !important;font-size:12px !important;font-weight:500 !important;box-shadow:none !important;}` +
      `${sel} #rc-end .btn svg{width:13px !important;height:13px !important;}` +
      `${sel} #rc-end .btn:hover{background:#45494e !important;border-color:#007acc !important;box-shadow:none !important;}` +
      `${sel} #rc-end #rc-new,${sel} #rc-end #rc-again{background:#0e639c !important;border-color:#1177bb !important;}` +
      `${sel} #rc-end #rc-new:hover,${sel} #rc-end #rc-again:hover{background:#1177bb !important;}` +
      `${sel} #rc-end #rc-end-save,${sel} #rc-end #rc-end-fr{background:#2d2d2d !important;border-color:#3c3c3c !important;color:#cccccc !important;margin-right:6px !important;margin-top:2px !important;height:26px !important;font-size:11.5px !important;}` +
      `${sel} #rc-end #rc-end-save:hover,${sel} #rc-end #rc-end-fr:hover{background:#37373d !important;color:#ffffff !important;}` +
      `${sel} #rc-end :is(.end-rep,#rc-end-rep,.danger,button.link){display:inline-block !important;width:auto !important;margin:8px 0 0 !important;padding:2px 0 !important;min-height:0 !important;background:transparent !important;border:0 !important;color:#858585 !important;font-size:11.5px !important;text-align:left !important;}` +
      `${sel} #rc-end :is(.end-rep,#rc-end-rep,.danger,button.link):hover{color:#f48771 !important;text-decoration:underline;}` +
      // Modal dialogs ("Who do you want to meet?", Report, Settings, Interests) -> VS Code Modal / Quick Pick style
      `${sel} dialog{background:#252526 !important;color:#cccccc !important;border:1px solid #454545 !important;border-radius:4px !important;box-shadow:0 8px 32px rgba(0,0,0,.65) !important;padding:18px 20px !important;font-family:"Segoe UI",system-ui,-apple-system,sans-serif !important;}` +
      `${sel} dialog::backdrop{background:rgba(0,0,0,.55) !important;backdrop-filter:blur(2px) !important;}` +
      `${sel} dialog :is(h1,h2,h3){font-family:"Segoe UI",system-ui,sans-serif !important;font-size:15px !important;font-weight:500 !important;color:#cccccc !important;margin:0 0 12px !important;}` +
      `${sel} dialog :is(.scope-opt span,.pick,.set-row,.it-box,.it-bar,.it-row,.card){border-radius:2px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#cccccc !important;box-shadow:none !important;font-size:12.5px !important;}` +
      `${sel} dialog :is(.scope-opt input:checked + span,.scope-opt[aria-pressed="true"],.pick[aria-pressed="true"],.it-pill[aria-pressed="true"]){background:#094771 !important;border-color:#007acc !important;color:#ffffff !important;}` +
      `${sel} dialog :is(.btn,.btn-primary,.btn-big,.it-go){border-radius:2px !important;min-height:32px !important;height:32px !important;padding:0 14px !important;font-family:"Segoe UI",system-ui,sans-serif !important;font-size:12.5px !important;font-weight:500 !important;background:#0e639c !important;color:#ffffff !important;border:1px solid #1177bb !important;box-shadow:none !important;}` +
      `${sel} dialog :is(.btn,.btn-primary,.btn-big,.it-go):hover{background:#1177bb !important;box-shadow:none !important;}` +
      `${sel} dialog .btn-ghost{background:#3a3d41 !important;border-color:#45494e !important;color:#ffffff !important;}` +
      `${sel} dialog .btn-ghost:hover{background:#45494e !important;border-color:#007acc !important;}` +
      `${sel} dialog .it-pill{border-radius:2px !important;min-height:28px !important;padding:3px 9px !important;background:#2d2d2d !important;border:1px solid #3c3c3c !important;color:#cccccc !important;font-size:12px !important;font-weight:400 !important;}` +
      `${sel} dialog :is(input[type="text"],input[type="search"],textarea){border-radius:2px !important;background:#3c3c3c !important;border:1px solid #3c3c3c !important;color:#cccccc !important;font-size:12.5px !important;}` +
      `${sel} dialog :is(input[type="text"],input[type="search"],textarea):focus{border-color:#007acc !important;outline:none !important;}` +
      `${sel} dialog :is(.flag,.it-ico,.scope-ico){filter:grayscale(1) contrast(1.15);opacity:.85;}`
    );
  };

  // Turns a theme into CSS. `html[data-crx-theme]` (0,1,1) beats the site's :root / [data-theme] (0,1,0).
  function buildCss(id, opts) {
    const t = THEMES[id];
    if (!t || !t.vars) return "";
    const sel = `html[data-crx-theme="${id}"]`;
    const decl = Object.entries(t.vars).map(([k, v]) => `--${k}:${v};`).join("");
    const crt = t.crt && (!opts || opts.crt !== false);
    return `${sel}{${decl}color-scheme:${t.scheme};}` + extraCss(sel, t) + motionCss(sel, t) + (t.retro ? retroCss(sel, t) : "") + (crt ? crtCss(sel) : "") + (t.pager ? pagerCss(sel, t, opts) : "") + emojiCss(sel) + (t.vscode ? vscodeCss(sel, t, opts) : "");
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
