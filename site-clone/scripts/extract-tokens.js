// extract-tokens.js — canonical design-token extraction script.
//
// Run this in the page via Claude-in-Chrome's javascript_tool (step 6 capture) or
// paste it into DevTools. It returns a JSON blob of the page's computed design
// tokens. Merge one blob per route into 06-design/tokens.json (dedup + frequency-rank).
//
// It captures FACTS — computed style values and geometry — not raw stylesheets or
// assets. Regenerate clean CSS from the output; never scrape verbatim.

(() => {
  const NODE_CAP = 400; // bound the walk so it stays fast on large pages
  const nodes = Array.from(document.querySelectorAll("*")).slice(0, NODE_CAP);
  const cs = (el) => (el ? getComputedStyle(el) : null);
  const one = (sel) => document.querySelector(sel);

  // --- CSS custom properties on :root (highest-fidelity source when present) ---
  const rootStyle = cs(document.documentElement);
  const customProps = {};
  for (let i = 0; i < rootStyle.length; i++) {
    const name = rootStyle[i];
    if (name.startsWith("--")) customProps[name] = rootStyle.getPropertyValue(name).trim();
  }

  // --- frequency helper ---
  const tally = (arr) => {
    const m = new Map();
    for (const v of arr) if (v && v !== "none" && v !== "normal") m.set(v, (m.get(v) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]); // [value, count] desc
  };

  // --- color: anchors + frequency histogram across the sample ---
  const colorAnchors = {
    htmlBg: cs(document.documentElement)?.backgroundColor,
    bodyBg: cs(document.body)?.backgroundColor,
    bodyText: cs(document.body)?.color,
    primaryBtn: cs(one("button, [role=button], .btn, a.button"))?.backgroundColor,
    link: cs(one("a[href]"))?.color,
    surface: cs(one("[class*=card], article, section, li"))?.backgroundColor,
    navActive: cs(one("[aria-current], nav .active, nav [class*=active]"))?.color,
  };
  const allColors = [];
  for (const el of nodes) {
    const s = cs(el);
    allColors.push(s.color, s.backgroundColor, s.borderColor);
  }
  const palette = tally(allColors.filter((c) => c && !c.includes("rgba(0, 0, 0, 0)"))).slice(0, 16);

  // --- typography: anchors + distinct size scale ---
  const typeAt = (sel) => {
    const s = cs(one(sel));
    return s ? { fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight } : null;
  };
  const typography = {
    body: typeAt("body"),
    h1: typeAt("h1"), h2: typeAt("h2"), h3: typeAt("h3"),
    button: typeAt("button, [role=button], .btn"),
    label: typeAt("label"),
  };
  const sizeScale = [...new Set(nodes.map((el) => cs(el).fontSize))]
    .map((v) => parseFloat(v)).filter(Boolean).sort((a, b) => a - b)
    .filter((v, i, a) => i === 0 || v - a[i - 1] >= 1) // dedup near-duplicates
    .map((v) => v + "px");

  // --- spacing: recurring padding/margin/gap values (normalize downstream) ---
  const spaceVals = [];
  for (const el of nodes) {
    const s = cs(el);
    for (const p of [s.paddingTop, s.paddingLeft, s.marginTop, s.gap]) {
      const n = parseFloat(p);
      if (n && n <= 96) spaceVals.push(n);
    }
  }
  const spacing = tally(spaceVals.map(String)).slice(0, 12).map(([v]) => parseFloat(v)).sort((a, b) => a - b);

  // --- radii / borders / shadows by frequency ---
  const radii = tally(nodes.map((el) => cs(el).borderRadius)).slice(0, 6).map(([v]) => v);
  const borders = tally(nodes.map((el) => { const s = cs(el); return s.borderTopWidth !== "0px" ? `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` : ""; })).slice(0, 6).map(([v]) => v);
  const shadows = tally(nodes.map((el) => cs(el).boxShadow)).slice(0, 6).map(([v]) => v);

  // --- fonts: families + whether they look web-available ---
  const families = new Set();
  nodes.forEach((el) => cs(el).fontFamily.split(",").forEach((f) => families.add(f.trim().replace(/['"]/g, ""))));
  const fonts = [...families].filter(Boolean).map((name) => ({ name }));

  return {
    meta: { url: location.href, title: document.title, capturedNodeCount: nodes.length },
    raw_custom_properties: customProps,
    color: { anchors: colorAnchors, palette },
    typography: { ...typography, sizeScale },
    space: { recurring: spacing, unit: "px" },
    radius: radii,
    border: borders,
    shadow: shadows,
    fonts,
  };
})();

// --- component-scoped variant: pass a selector, get one element's full box/type/color ---
// function extractComponent(sel) {
//   const el = document.querySelector(sel); if (!el) return null;
//   const s = getComputedStyle(el); const r = el.getBoundingClientRect();
//   return { selector: sel, box: { w: r.width, h: r.height, padding: s.padding, margin: s.margin, gap: s.gap },
//     radius: s.borderRadius, border: `${s.borderWidth} ${s.borderStyle} ${s.borderColor}`, shadow: s.boxShadow,
//     bg: s.backgroundColor, color: s.color, font: `${s.fontWeight} ${s.fontSize}/${s.lineHeight} ${s.fontFamily}`,
//     display: s.display, flex: s.flexDirection, align: s.alignItems, justify: s.justifyContent };
// }
