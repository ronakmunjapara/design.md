export function extractAll() {
  function isVisible(el) {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  }

  function collectElements(limit) {
    const selectors = [
      'body', 'h1,h2,h3,h4,h5,h6', 'p', 'a', 'button',
      'input,textarea,select', 'label', 'nav,header,footer,main,section,article,aside',
      'ul li,ol li', 'table,th,td', '[role="button"]',
      '[class*="card"]', '[class*="btn"]', '[tabindex]'
    ];
    const seen = new Set();
    const output = [];
    for (const selector of selectors) {
      const nodes = document.querySelectorAll(selector);
      for (const node of nodes) {
        if (!(node instanceof HTMLElement) || seen.has(node) || !isVisible(node)) continue;
        seen.add(node);
        output.push(node);
        if (output.length >= limit) return output;
      }
    }
    if (output.length === 0 && document.body) output.push(document.body);
    return output;
  }

  function countComponents() {
    const map = {
      buttons: "button, [role='button'], .btn, [class*='button']",
      links: 'a[href]',
      inputs: 'input, textarea, select',
      cards: ".card, [class*='card'], article",
      navigation: 'nav, header',
      lists: 'ul, ol',
      tables: 'table'
    };
    return Object.entries(map).map(([type, selector]) => ({ type, count: document.querySelectorAll(selector).length }));
  }

  function metaContent(name, property = false) {
    const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    const el = document.querySelector(selector);
    if (!el) return '';
    return (el.getAttribute('content') || '').trim().replace(/\s+/g, ' ');
  }

  function collectTexts(selector, limit, maxLen) {
    const seen = new Set();
    const output = [];
    for (const node of document.querySelectorAll(selector)) {
      if (!(node instanceof HTMLElement)) continue;
      const text = (node.innerText || node.textContent || '').trim().replace(/\s+/g, ' ');
      if (!text || text.length > maxLen || seen.has(text)) continue;
      seen.add(text);
      output.push(text);
      if (output.length >= limit) break;
    }
    return output;
  }

  function countByText(selector, keywords) {
    let count = 0;
    for (const node of document.querySelectorAll(selector)) {
      if (!(node instanceof HTMLElement)) continue;
      const text = (node.innerText || node.textContent || '').toLowerCase().trim().replace(/\s+/g, ' ');
      if (text && keywords.some(k => text.includes(k))) count++;
    }
    return count;
  }

  function collectSignals() {
    const title = document.title || '';
    const description = metaContent('description');
    const keywords = metaContent('keywords');
    const ogType = metaContent('og:type', true);
    const ogSiteName = metaContent('og:site_name', true);
    const appName = metaContent('application-name');
    const headings = collectTexts('h1, h2', 10, 120);
    const navTexts = collectTexts('nav a, nav button, header a, header button', 24, 50);
    const ctaTexts = collectTexts("button, [role='button'], a[class*='button'], a[class*='btn'], input[type='submit']", 24, 40);
    const bodyText = (document.body?.innerText || '').slice(0, 14000).trim().replace(/\s+/g, ' ');

    return {
      title, description, keywords, ogType, ogSiteName, appName,
      pathname: window.location.pathname || '/',
      hostname: window.location.hostname || '',
      headings, navTexts, ctaTexts, textSample: bodyText,
      elementCounts: {
        forms: document.querySelectorAll('form').length,
        inputs: document.querySelectorAll('input, textarea, select').length,
        tables: document.querySelectorAll('table').length,
        codeBlocks: document.querySelectorAll('pre, code').length,
        articles: document.querySelectorAll('article').length,
        pricingSections: countByText('section, div, article', ['pricing', 'plans']),
        productMarkers: document.querySelectorAll("[itemtype*='Product'], [class*='product'], [id*='product'], [data-product]").length,
        authMarkers: countByText('a, button, label, span', ['sign in', 'log in', 'login', 'register', 'dashboard', 'workspace']),
        checkoutMarkers: countByText('a, button, span', ['add to cart', 'checkout', 'buy now', 'cart'])
      }
    };
  }

  const _hexCache = new Map();
  function toCanonicalColor(value) {
    if (!value) return null;
    const raw = String(value).trim().toLowerCase();
    if (!raw) return null;
    if (_hexCache.has(raw)) return _hexCache.get(raw);
    let result = null;
    if (raw.startsWith('#')) { result = raw; }
    else {
      const match = raw.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (match) {
        const [r, g, b] = [match[1], match[2], match[3]].map(x => Math.max(0, Math.min(255, Math.round(Number(x)))));
        result = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
      } else { result = raw; }
    }
    _hexCache.set(raw, result);
    return result;
  }

  function isTransparent(v) { return !v || v === 'rgba(0, 0, 0, 0)' || v === 'transparent'; }
  function incFreq(map, key) { const k = toCanonicalColor(key) || key; map[k] = (map[k] || 0) + 1; }

  const elements = collectElements(400);
  const typography = [];
  const colors = [];
  const spacing = [];
  const radius = [];
  const shadows = [];
  const motion = [];
  const rawColors = { text: [], bg: [], border: [], outline: [] };
  const colorFreq = { text: {}, bg: {}, border: {}, outline: {} };
  const fontSigs = new Map();

  for (const el of elements) {
    const style = window.getComputedStyle(el);

    const font = style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
    const size = style.fontSize;
    const fk = `${font}|${size}|${style.fontWeight}|${style.lineHeight}|${style.letterSpacing}`;
    fontSigs.set(fk, (fontSigs.get(fk) || 0) + 1);

    typography.push({
      fontFamily: style.fontFamily,
      fontSize: size,
      fontWeight: style.fontWeight,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing
    });

    const textCol = style.color;
    const bgCol = style.backgroundColor;
    const borderCol = style.borderColor;
    const outlineCol = style.outlineColor;

    colors.push({ textColor: textCol, backgroundColor: bgCol, borderColor: borderCol, outlineColor: outlineCol });

    if (!isTransparent(textCol)) { rawColors.text.push(textCol); incFreq(colorFreq.text, textCol); }
    if (!isTransparent(bgCol)) { rawColors.bg.push(bgCol); incFreq(colorFreq.bg, bgCol); }
    if (!isTransparent(borderCol)) { rawColors.border.push(borderCol); incFreq(colorFreq.border, borderCol); }
    if (!isTransparent(outlineCol)) { rawColors.outline.push(outlineCol); incFreq(colorFreq.outline, outlineCol); }

    spacing.push({
      marginTop: style.marginTop, marginRight: style.marginRight,
      marginBottom: style.marginBottom, marginLeft: style.marginLeft,
      paddingTop: style.paddingTop, paddingRight: style.paddingRight,
      paddingBottom: style.paddingBottom, paddingLeft: style.paddingLeft
    });

    radius.push(style.borderRadius);
    shadows.push(style.boxShadow);

    motion.push({
      transitionDuration: style.transitionDuration,
      transitionTimingFunction: style.transitionTimingFunction,
      animationDuration: style.animationDuration,
      animationTimingFunction: style.animationTimingFunction
    });
  }

  const topFonts = [...fontSigs.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([key]) => { const p = key.split('|'); return { family: p[0], size: p[1], weight: p[2], lineHeight: p[3], letterSpacing: p[4] }; });

  const compCounts = countComponents();
  const signals = collectSignals();

  return {
    source: { url: window.location.href, title: document.title || '' },
    sampledAt: new Date().toISOString(),
    totalElements: document.querySelectorAll('*').length,
    sampledElements: elements.length,
    typography, colors, spacing, radius, shadows, motion,
    topFonts,
    rawColors,
    colorFreq,
    components: compCounts,
    siteSignals: signals
  };
}
