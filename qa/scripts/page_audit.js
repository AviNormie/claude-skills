(og) => {
  // Page audit for /qa. Read-only: collects facts, changes nothing on the page.
  // Run it in the page as:
  //   JSON.stringify((<this file>)())             on the original (OG) — keep `.signature`
  //   JSON.stringify((<this file>)(<signature>))  on the clone — also returns `ogDiff`
  // The full result stays on window.__qaAudit (e.g. JSON.stringify(window.__qaAudit.controls.slice(60, 120))).
  // Everything here is a hint to confirm by hand, not a verdict.
  const MAX = 60;
  const origin = location.origin;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0';
  };
  const text = (el) => (el.innerText || el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const selector = (el) => {
    if (el.id) return `#${CSS.escape(el.id)}`;
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.classList.length) part += '.' + [...node.classList].slice(0, 2).map((c) => CSS.escape(c)).join('.');
      const parent = node.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.tagName === node.tagName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
      }
      parts.unshift(part);
      node = parent;
    }
    return parts.join(' > ');
  };
  const disabledLike = (el) => {
    const s = getComputedStyle(el);
    return el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true' ||
      s.pointerEvents === 'none' || s.cursor === 'not-allowed' ||
      (el.tagName === 'A' && !el.getAttribute('href'));
  };

  // Click handlers are only detectable on React pages (props live on the DOM node).
  // handler: true = found, false = React page and none found, null = can't tell (click it).
  const reactProps = (el) => {
    const k = Object.keys(el).find((key) => key.startsWith('__reactProps$'));
    return k ? el[k] : null;
  };
  const isReact = [...document.querySelectorAll('body *')].slice(0, 400).some((el) => reactProps(el));
  const hasHandler = (el) => {
    for (let n = el, i = 0; n && n.nodeType === 1 && i < 3; n = n.parentElement, i++) {
      const p = reactProps(n);
      if (n.onclick || (p && (p.onClick || p.onMouseDown || p.onPointerDown || p.onChange))) return true;
    }
    return isReact ? false : null;
  };

  // Links
  const externalLinks = [];
  const internalLinks = [];
  const seenInternal = new Set();
  for (const a of document.querySelectorAll('a')) {
    if (!visible(a)) continue;
    const raw = a.getAttribute('href');
    let href = null;
    try { href = raw ? new URL(raw, location.href) : null; } catch (e) { href = null; }
    const isMailTel = raw && /^(mailto|tel|sms):/i.test(raw);
    const isExternal = isMailTel || (href && /^https?:$/.test(href.protocol) && href.origin !== origin);
    if (isExternal) {
      externalLinks.push({
        text: text(a), href: raw, target: a.getAttribute('target'),
        cursor: getComputedStyle(a).cursor, disabledLike: disabledLike(a), selector: selector(a),
      });
    } else if (href && href.origin === origin) {
      const path = href.pathname + href.search + href.hash;
      if (!seenInternal.has(path)) {
        seenInternal.add(path);
        internalLinks.push({ text: text(a), path, target: a.getAttribute('target') });
      }
    }
  }

  // Every control on the page: the seed for the hunt ledger and for the OG diff.
  const CONTROLS = 'a, button, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="switch"], [role="combobox"]';
  const controls = [];
  for (const el of document.querySelectorAll(CONTROLS)) {
    if (!visible(el)) continue;
    const href = el.getAttribute('href');
    controls.push({
      text: text(el), kind: el.tagName === 'A' ? 'link' : (el.getAttribute('role') || el.tagName.toLowerCase()),
      href, target: el.getAttribute('target'), cursor: getComputedStyle(el).cursor,
      disabledLike: disabledLike(el), handler: hasHandler(el),
      submits: el.tagName === 'BUTTON' && !!el.form && (el.getAttribute('type') || 'submit') === 'submit',
      selector: selector(el),
    });
  }
  // Looks live, goes nowhere: no usable href, no handler, not a submit button.
  const deadHref = (h) => !h || h === '#' || /^javascript:/i.test(h);
  const deadControls = controls
    .filter((c) => !c.disabledLike && !c.submits && c.handler === false && deadHref(c.href))
    .slice(0, MAX);

  // Login / logout / sign-up controls: never built, must be cursor-blocked like off-domain links.
  const AUTH = /\b(log ?in|log ?out|logout|login|sign ?in|sign ?out|sign ?up|signup|register|create (an |your )?account|forgot (your )?password)\b/i;
  const authControls = controls
    .filter((c) => c.text.length <= 40 && AUTH.test(c.text))
    .map((c) => ({ text: c.text, href: c.href, cursor: c.cursor, disabledLike: c.disabledLike, blocked: c.cursor === 'not-allowed', selector: c.selector }));

  // Marketing / support style controls that usually lead off-domain.
  const outOfScopeCandidates = [];
  const keywords = /(request (a )?demo|pricing|contact (our team|us|sales)|get started|learn more|notify us|claim your profile|request new|help cent(er|re)|support|feedback|chat (now|with)|app store|google play|download the app)/i;
  for (const c of controls) {
    if (keywords.test(c.text)) outOfScopeCandidates.push({ text: c.text, kind: c.kind, href: c.href, cursor: c.cursor, disabledLike: c.disabledLike, selector: c.selector });
  }

  // One walk over the page: link-coloured text, pointer cursors on non-controls, clipped text, sticky/fixed bars.
  const linkColor = (() => {
    const a = [...document.querySelectorAll('a[href]')].find(visible);
    return a ? getComputedStyle(a).color : null;
  })();
  const SEMANTIC = 'a, button, input, select, textarea, label, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="option"], [role="switch"], [role="combobox"], [role="checkbox"], [role="radio"], [tabindex]';
  const linkColoredText = [];
  const pointerNoControl = [];
  const truncated = [];
  const sticky = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    const t = text(el);
    if (s.position === 'sticky' || s.position === 'fixed') {
      if (sticky.length < MAX) sticky.push({ text: t.slice(0, 60), position: s.position, top: s.top, selector: selector(el) });
    }
    if (!t) continue;
    if (s.cursor === 'pointer' && !el.closest(SEMANTIC) && pointerNoControl.length < MAX) {
      const parent = el.parentElement;
      // topmost pointer element only; children inherit the cursor
      if (!parent || getComputedStyle(parent).cursor !== 'pointer') {
        pointerNoControl.push({ text: t, handler: hasHandler(el), selector: selector(el) });
      }
    }
    if (el.children.length === 0 && linkColor && s.color === linkColor && linkColoredText.length < MAX &&
      !el.closest('a, button, [role="button"], [role="link"]') && s.cursor !== 'not-allowed') {
      linkColoredText.push({ text: t, cursor: s.cursor, selector: selector(el) });
    }
    if (el.children.length <= 2 && truncated.length < MAX) {
      const clipsX = el.scrollWidth > el.clientWidth + 1 && ['hidden', 'clip'].includes(s.overflowX);
      const clipsY = el.scrollHeight > el.clientHeight + 1 && ['hidden', 'clip'].includes(s.overflowY);
      if (clipsX || clipsY) truncated.push({ text: t, ellipsis: s.textOverflow === 'ellipsis', hasTitle: !!el.getAttribute('title'), selector: selector(el) });
    }
  }

  // Form fields
  const labelFor = (el) => {
    if (el.id) {
      const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (l) return text(l);
    }
    const wrap = el.closest('label');
    if (wrap) return text(wrap);
    return el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('name') || '';
  };
  const inputs = [];
  for (const el of document.querySelectorAll('input, textarea, select, [contenteditable="true"]')) {
    if (!visible(el)) continue;
    const type = (el.getAttribute('type') || (el.tagName === 'INPUT' ? 'text' : el.tagName)).toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) continue;
    const isChoice = type === 'checkbox' || type === 'radio';
    inputs.push({
      label: labelFor(el).slice(0, 80), tag: el.tagName.toLowerCase(), type,
      name: el.getAttribute('name'), id: el.id || null,
      maxlength: el.getAttribute('maxlength'), minlength: el.getAttribute('minlength'),
      required: el.required || el.getAttribute('aria-required') === 'true',
      pattern: el.getAttribute('pattern'), min: el.getAttribute('min'), max: el.getAttribute('max'),
      step: el.getAttribute('step'), inputmode: el.getAttribute('inputmode'),
      placeholder: el.getAttribute('placeholder'), disabled: el.disabled || false,
      // first-render default: QA compares these with OG
      value: isChoice ? el.checked : el.tagName === 'SELECT' ? (el.selectedOptions[0] ? text(el.selectedOptions[0]) : null) : (el.value || '').slice(0, 60),
      resize: el.tagName === 'TEXTAREA' ? getComputedStyle(el).resize : undefined,
      form: el.form ? (el.form.id || el.form.getAttribute('name') || selector(el.form)) : null,
      selector: selector(el),
    });
  }
  const forms = [...document.querySelectorAll('form')].filter(visible).map((f) => ({
    selector: selector(f), id: f.id || null, noValidate: f.noValidate,
    fields: [...f.elements].filter((e) => e.name || e.id).length,
  }));
  // Browser-native widgets: OG almost always has a custom dropdown / calendar instead.
  const nativeControls = inputs
    .filter((i) => i.tag === 'select' || ['date', 'time', 'datetime-local', 'month', 'week', 'color'].includes(i.type))
    .map((i) => ({ label: i.label, tag: i.tag, type: i.type, selector: i.selector }));

  // Images
  const brokenImages = [];
  const missingImages = [];
  for (const img of document.querySelectorAll('img')) {
    if (!visible(img)) continue;
    const src = img.getAttribute('src');
    if (!src) missingImages.push({ alt: img.alt, selector: selector(img) });
    else if (img.complete && img.naturalWidth === 0) brokenImages.push({ src, alt: img.alt, selector: selector(img) });
  }

  // Layout: page-level horizontal scroll, overlays poking out of the viewport, background scroll under a modal.
  const de = document.documentElement;
  const OVERLAY = '[role="dialog"], dialog[open], [aria-modal="true"], [role="tooltip"], [role="menu"], [role="listbox"]';
  const offscreen = [];
  for (const el of document.querySelectorAll(OVERLAY)) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1) {
      offscreen.push({ text: text(el).slice(0, 60), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), selector: selector(el) });
    }
  }
  const openDialogs = [...document.querySelectorAll('[role="dialog"], dialog[open], [aria-modal="true"]')].filter(visible).length;
  const bodyStyle = getComputedStyle(document.body);
  const htmlStyle = getComputedStyle(de);
  const locks = (s) => ['hidden', 'clip'].includes(s.overflowY) || s.position === 'fixed';
  const layout = {
    horizontalScroll: de.scrollWidth > de.clientWidth + 1,
    offscreen,
    openDialogs,
    // open this audit again with a modal open: true here means the page behind still scrolls
    modalWithoutScrollLock: openDialogs > 0 && de.scrollHeight > innerHeight + 1 && !locks(bodyStyle) && !locks(htmlStyle),
  };

  // Text that should never reach QA (confirm against OG: OG sometimes shows "NaN" itself).
  const SUSPECTS = [
    ['backend-leak', /Internal Server Error|Value error|Input should be|Traceback|\[object \w+\]|\bundefined\b|\bNaN\b|\bnull\b|Invalid Date/],
    ['test-data', /lorem ipsum|\basdf\w*|\bsadasd\w*|\bqwerty|\btest khan\b|\btest\d*\b|\bzzqa|example\.(com|org)/i],
    ['repeated-letters', /\b([a-z])\1{4,}\b/i],
    ['zero-value', /\$0\.00|\b0 (min|mins|results|items)\b/i],
  ];
  const ZONE = /\b(GMT|UTC) ?[+-]\d{1,2}(:\d{2})?\b|\b(IST|E[SD]?T|P[SD]?T|C[SD]?T)\b/;
  const suspectText = [];
  const timeStrings = [];
  const lines = (document.body.innerText || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 3000);
  for (const line of lines) {
    for (const [kind, re] of SUSPECTS) {
      if (suspectText.length < MAX && re.test(line)) suspectText.push({ kind, text: line.slice(0, 160) });
    }
    if (timeStrings.length < 20 && ZONE.test(line)) timeStrings.push(line.slice(0, 160));
  }

  // Requests that left the app host (the environment must be fully offline).
  const externalRequests = [...new Set(performance.getEntriesByType('resource').map((e) => {
    try { return new URL(e.name).origin; } catch (err) { return null; }
  }).filter((o) => o && o !== 'null' && o !== origin && !/^chrome-extension:/.test(o)))];

  // Page furniture QA compares word for word.
  const uniq = (arr) => [...new Set(arr.filter(Boolean))];
  const headings = uniq([...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')].filter(visible).map(text)).slice(0, 80);
  const tableHeaders = uniq([...document.querySelectorAll('th, [role="columnheader"]')].filter(visible).map(text)).slice(0, 80);
  const crumb = [...document.querySelectorAll('[aria-label*="breadcrumb" i], [class*="breadcrumb" i]')].find(visible);
  const icon = document.querySelector('link[rel~="icon"]');

  // Compact fingerprint: take it from OG, pass it back in on the clone.
  // Labels over 40 chars are dropped: those are mostly data (card titles), which differs by design.
  const short = (arr) => uniq(arr).filter((t) => t.length <= 40);
  const signature = {
    title: document.title,
    breadcrumb: crumb ? text(crumb) : null,
    controls: short(controls.map((c) => c.text)).slice(0, 250),
    headings: short(headings),
    tableHeaders,
    inputs: inputs.filter((i) => i.label).slice(0, 80).map((i) => ({ label: i.label, tag: i.tag, type: i.type, maxlength: i.maxlength, required: i.required, value: i.value })),
    newTab: short(controls.filter((c) => c.target === '_blank').map((c) => c.text)),
    sticky: short(sticky.map((s) => s.text)),
  };

  let ogDiff = null;
  if (og) {
    const only = (a, b) => (a || []).filter((x) => !(b || []).includes(x));
    const changed = (a, b) => (a === b ? null : { og: a, clone: b });
    const inputMismatches = [];
    for (const o of og.inputs || []) {
      const c = signature.inputs.find((i) => i.label.toLowerCase() === o.label.toLowerCase());
      if (!c) { inputMismatches.push({ label: o.label, issue: 'missing in clone' }); continue; }
      for (const key of ['tag', 'type', 'maxlength', 'required', 'value']) {
        if (String(o[key]) !== String(c[key])) inputMismatches.push({ label: o.label, field: key, og: o[key], clone: c[key] });
      }
    }
    ogDiff = {
      title: changed(og.title, signature.title),
      breadcrumb: changed(og.breadcrumb, signature.breadcrumb),
      missingControls: only(og.controls, signature.controls),
      extraControls: only(signature.controls, og.controls),
      missingHeadings: only(og.headings, signature.headings),
      extraHeadings: only(signature.headings, og.headings),
      missingTableHeaders: only(og.tableHeaders, signature.tableHeaders),
      extraTableHeaders: only(signature.tableHeaders, og.tableHeaders),
      inputMismatches,
      extraInputs: signature.inputs.filter((c) => !(og.inputs || []).some((o) => o.label.toLowerCase() === c.label.toLowerCase())).map((c) => c.label),
      newTabOnlyInOg: only(og.newTab, signature.newTab),
      newTabOnlyInClone: only(signature.newTab, og.newTab),
      stickyMissing: only(og.sticky, signature.sticky),
    };
  }

  const result = {
    url: location.href, title: document.title, favicon: icon ? icon.getAttribute('href') : null,
    viewport: { w: innerWidth, h: innerHeight }, react: isReact,
    counts: {
      controls: controls.length, deadControls: deadControls.length, externalLinks: externalLinks.length,
      authControls: authControls.length, inputs: inputs.length, forms: forms.length, nativeControls: nativeControls.length,
      truncated: truncated.length, brokenImages: brokenImages.length, suspectText: suspectText.length,
      externalRequests: externalRequests.length,
    },
    ogDiff,
    externalLinks: externalLinks.slice(0, MAX),
    authControls,
    outOfScopeCandidates: outOfScopeCandidates.slice(0, MAX),
    deadControls, pointerNoControl, linkColoredText,
    internalLinks: internalLinks.slice(0, 200),
    forms, inputs: inputs.slice(0, 120), nativeControls,
    layout, sticky, truncated, brokenImages, missingImages,
    suspectText, timeStrings, externalRequests,
    headings, tableHeaders, breadcrumb: signature.breadcrumb,
    signature,
    controls,
    textSample: lines.join('\n').slice(0, 6000),
  };
  window.__qaAudit = result;
  // controls and textSample stay on window.__qaAudit; the return value is the part worth reading first
  return { ...result, controls: undefined, textSample: undefined, signature: og ? undefined : signature };
}
