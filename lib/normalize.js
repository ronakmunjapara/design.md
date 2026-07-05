const TEXT_NAMES = ['primary', 'secondary', 'tertiary', 'inverse'];
const SURFACE_NAMES = ['base', 'muted', 'raised', 'strong'];
const BORDER_NAMES = ['default', 'muted', 'strong'];
const SIZE_NAMES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'];
const MOTION_NAMES = ['instant', 'fast', 'normal', 'slow', 'slower'];

export function normalizeExtractedStyles(payload) {
  const fontFamilyMap = new Map();
  const textColorMap = new Map();
  const bgColorMap = new Map();
  const borderColorMap = new Map();
  const focusColorMap = new Map();
  const spacingMap = new Map();
  const radiusMap = new Map();
  const shadowMap = new Map();
  const motionDurationMap = new Map();
  const motionEasingMap = new Map();
  const fontSizeMap = new Map();

  for (const row of payload.typography || []) {
    const px = parseFloat(row.fontSize);
    if (isFinite(px)) inc(fontSizeMap, String(px));
    const fam = normalizeFontStack(row.fontFamily);
    if (fam) inc(fontFamilyMap, fam);
  }

  for (const row of payload.colors || []) {
    trackColor(textColorMap, row.textColor);
    trackColor(bgColorMap, row.backgroundColor);
    trackColor(borderColorMap, row.borderColor);
    trackColor(focusColorMap, row.outlineColor);
  }

  for (const row of payload.spacing || []) {
    for (const prop of ['marginTop','marginRight','marginBottom','marginLeft','paddingTop','paddingRight','paddingBottom','paddingLeft']) {
      const px = parseFloat(row[prop]);
      if (isFinite(px) && px > 0) inc(spacingMap, String(px));
    }
  }

  for (const v of payload.radius || []) {
    const px = parseFloat(v);
    if (isFinite(px) && px > 0) inc(radiusMap, String(px));
  }

  for (const v of payload.shadows || []) {
    const s = String(v || '').trim();
    if (s && s !== 'none') inc(shadowMap, s.replace(/\s+/g, ' '));
  }

  for (const row of payload.motion || []) {
    const dur = parseDuration(row.transitionDuration) ?? parseDuration(row.animationDuration);
    const easing = String(row.transitionTimingFunction || row.animationTimingFunction || '').trim();
    if (dur !== null && dur > 0) inc(motionDurationMap, String(dur));
    if (easing && easing !== 'ease') inc(motionEasingMap, easing);
  }

  const typographyScale = toTokens(sortKeys(fontSizeMap), SIZE_NAMES, 'font.size');
  const mainFont = inferMainFont(payload.typography || [], fontFamilyMap);
  const spacingScale = toTokens(sortKeys(spacingMap), [], 'space', true);
  const radiusTokens = toTokens(sortKeys(radiusMap), ['xs','sm','md','lg','xl','2xl'], 'radius');
  const shadowTokens = rankTokens(shadowMap, 'shadow');
  const motionDurationTokens = toTokens(sortKeys(motionDurationMap), MOTION_NAMES, 'motion.duration', false, 'ms');
  const motionEasingTokens = rankTokens(motionEasingMap, 'motion.easing', true);
  const colorPalette = buildColorPalette(textColorMap, bgColorMap, borderColorMap, focusColorMap);
  const siteProfile = inferProfile(payload);

  const diagnostics = [];
  if (payload.sampledElements < 30) diagnostics.push('Low sample size: fewer than 30 visible elements were extracted.');
  if (colorPalette.length < 4) diagnostics.push('Limited color diversity; color token inference confidence is low.');
  if (typographyScale.length < 3) diagnostics.push('Limited typography variety; size scale may need manual refinement.');
  if (!mainFont.familyStack) diagnostics.push('Main font family could not be confidently extracted.');
  if (siteProfile.confidence === 'low') diagnostics.push('Audience and product surface inference is low; verify generated brand context.');

  return {
    source: payload.source,
    sampledAt: payload.sampledAt,
    sampledElements: payload.sampledElements,
    totalElements: payload.totalElements,
    typographyScale, mainFont, colorPalette,
    spacingScale, radiusTokens, shadowTokens,
    motionDurationTokens, motionEasingTokens,
    componentHints: summarizeComponents(payload.components || []),
    siteProfile, diagnostics
  };
}

function trackColor(map, value) {
  const hex = toCanonical(value);
  if (hex && !hex.includes('transparent')) inc(map, hex);
}

function inferMainFont(rows, familyMap) {
  const top = topEntries(familyMap, 1)[0];
  if (!top) return { familyStack: '', primaryFamily: '', weight: '', size: '', lineHeight: '', usage: 0, confidence: 'low' };
  const familyStack = top.key;
  const primaryFamily = familyStack.split(',')[0]?.trim().replace(/['"]/g, '') || '';
  const styleMap = new Map();
  for (const row of rows) {
    if (normalizeFontStack(row.fontFamily) !== familyStack) continue;
    const key = JSON.stringify({ weight: row.fontWeight || '', size: row.fontSize || '', lineHeight: row.lineHeight || '' });
    inc(styleMap, key);
  }
  const topStyle = topEntries(styleMap, 1)[0];
  const style = topStyle ? JSON.parse(topStyle.key) : {};
  const ratio = rows.length > 0 ? top.count / rows.length : 0;
  const confidence = ratio >= 0.45 && (topStyle?.count || 0) >= 3 ? 'high' : ratio >= 0.2 ? 'medium' : 'low';
  return { familyStack, primaryFamily, weight: style.weight || '', size: style.size || '', lineHeight: style.lineHeight || '', usage: top.count, confidence };
}

function buildColorPalette(textMap, bgMap, borderMap, focusMap) {
  const rows = [];
  topEntries(textMap, 4).forEach((e, i) => rows.push({ token: `color.text.${TEXT_NAMES[i] || `level${i+1}`}`, value: e.key, usage: e.count }));
  topEntries(bgMap, 4).forEach((e, i) => rows.push({ token: `color.surface.${SURFACE_NAMES[i] || `level${i+1}`}`, value: e.key, usage: e.count }));
  topEntries(borderMap, 3).forEach((e, i) => rows.push({ token: `color.border.${BORDER_NAMES[i] || `level${i+1}`}`, value: e.key, usage: e.count }));
  const f = topEntries(focusMap, 1)[0];
  if (f) rows.push({ token: 'color.focus.ring', value: f.key, usage: f.count });
  return dedupeByValue(rows);
}

function inferProfile(payload) {
  const signals = payload.siteSignals || {};
  const counts = signals.elementCounts || {};
  const corpus = buildCorpus(payload, signals);
  const evidence = [];

  const surfaceScores = { documentation: 0, dashboard: 0, marketing: 0, content: 0, ecommerce: 0, webapp: 0 };
  surfaceScores.documentation += kwScore(corpus, ['docs','documentation','api','reference','sdk','cli','guide','tutorial','endpoint','quickstart'], 0.8, evidence, 'documentation');
  surfaceScores.documentation += numCue(counts.codeBlocks, 4, 0.35, evidence, 'code blocks');
  surfaceScores.documentation += pathCue(signals.pathname, ['/docs','/documentation','/api'], 2, evidence, 'documentation path');
  surfaceScores.dashboard += kwScore(corpus, ['dashboard','workspace','settings','analytics','reports','admin','billing','projects','users','team'], 0.7, evidence, 'dashboard');
  surfaceScores.dashboard += numCue(counts.forms, 3, 0.4, evidence, 'forms');
  surfaceScores.dashboard += numCue(counts.inputs, 8, 0.2, evidence, 'inputs');
  surfaceScores.dashboard += numCue(counts.authMarkers, 2, 0.35, evidence, 'auth markers');
  surfaceScores.marketing += kwScore(corpus, ['features','pricing','contact sales','book demo','testimonials','enterprise','why','benefits','get started','start free'], 0.6, evidence, 'marketing');
  surfaceScores.marketing += numCue(counts.pricingSections, 1, 1.4, evidence, 'pricing sections');
  surfaceScores.content += kwScore(corpus, ['blog','article','news','read more','newsletter','editorial','author','published'], 0.7, evidence, 'content');
  surfaceScores.content += numCue(counts.articles, 2, 0.5, evidence, 'article containers');
  surfaceScores.ecommerce += kwScore(corpus, ['shop','product','checkout','cart','sku','inventory','buy now','shipping','order','wishlist'], 0.8, evidence, 'ecommerce');
  surfaceScores.ecommerce += numCue(counts.productMarkers, 1, 1.1, evidence, 'product markers');
  surfaceScores.ecommerce += numCue(counts.checkoutMarkers, 1, 1.2, evidence, 'checkout markers');
  surfaceScores.webapp += kwScore(corpus, ['account','profile','workspace','app','platform','notifications','integrations'], 0.35, evidence, 'webapp');
  const bestSurface = pickTop(surfaceScores);

  const audienceScores = { developer: 0, operator: 0, business: 0, consumer: 0, reader: 0, general: 0 };
  audienceScores.developer += kwScore(corpus, ['developer','api','sdk','cli','repository','github','code','integration','docs','terminal'], 0.75, evidence, 'developer');
  audienceScores.developer += numCue(counts.codeBlocks, 3, 0.45, evidence, 'developer code blocks');
  audienceScores.operator += kwScore(corpus, ['dashboard','workspace','manage','settings','admin','team','reports','billing','monitor'], 0.55, evidence, 'operator');
  audienceScores.operator += numCue(counts.forms, 2, 0.35, evidence, 'operator workflows');
  audienceScores.business += kwScore(corpus, ['enterprise','teams','pricing','sales','compliance','roi','case study','customers','business'], 0.55, evidence, 'business');
  audienceScores.consumer += kwScore(corpus, ['shop','cart','checkout','buy','shipping','deal','discount','collection','product'], 0.65, evidence, 'consumer');
  audienceScores.consumer += numCue(counts.productMarkers, 1, 0.6, evidence, 'consumer product markers');
  audienceScores.reader += kwScore(corpus, ['blog','article','newsletter','guide','news','story','read','insights'], 0.55, evidence, 'reader');
  audienceScores.reader += numCue(counts.articles, 2, 0.4, evidence, 'reader article containers');

  const surfaceBoost = { documentation: 'developer', dashboard: 'operator', ecommerce: 'consumer', marketing: 'business', content: 'reader' };
  if (surfaceBoost[bestSurface.key]) audienceScores[surfaceBoost[bestSurface.key]] += 1.2;

  audienceScores.general += kwScore(corpus, ['home','welcome','about','contact'], 0.2, evidence, 'general');
  const bestAudience = pickTop(audienceScores);

  return {
    audience: toAudience(bestAudience.key, bestSurface.key),
    productSurface: toSurface(bestSurface.key),
    confidence: lowerConf(confidenceLvl(bestSurface), confidenceLvl(bestAudience)),
    evidence: [...new Set(evidence.filter(Boolean))].slice(0, 8)
  };
}

function buildCorpus(payload, signals) {
  return String(payload.source?.url || '') + ' ' +
    String(payload.source?.title || '') + ' ' +
    String(signals.title || '') + ' ' +
    String(signals.description || '') + ' ' +
    String(signals.keywords || '') + ' ' +
    String(signals.ogType || '') + ' ' +
    String(signals.ogSiteName || '') + ' ' +
    String(signals.appName || '') + ' ' +
    String(signals.pathname || '') + ' ' +
    (signals.headings || []).join(' ') + ' ' +
    (signals.navTexts || []).join(' ') + ' ' +
    (signals.ctaTexts || []).join(' ') + ' ' +
    (signals.textSample || '').slice(0, 2400);
}

function toSurface(key) {
  const m = { documentation: 'documentation site', dashboard: 'dashboard web app', marketing: 'marketing site', content: 'content site', ecommerce: 'e-commerce storefront' };
  return m[key] || 'web app';
}

function toAudience(key, surfaceKey) {
  const m = { developer: 'developers and technical teams', operator: 'authenticated users and operators', business: 'buyers, teams, and decision-makers', consumer: 'online shoppers and consumers', reader: 'readers and knowledge seekers' };
  return m[key] || fallbackAudience(surfaceKey);
}

function fallbackAudience(surfaceKey) {
  const m = { documentation: 'developers and technical teams', marketing: 'prospective customers and evaluators', dashboard: 'authenticated users and operators', ecommerce: 'online shoppers and consumers', content: 'readers and subscribers' };
  return m[surfaceKey] || 'website visitors and product users';
}

function kwScore(corpus, keywords, weight, evidence, label) {
  let hits = 0;
  for (const kw of keywords) { if (corpus.toLowerCase().includes(kw)) hits++; }
  if (hits > 0) evidence.push(`${label}: ${hits} hit${hits > 1 ? 's' : ''}`);
  return hits * weight;
}

function numCue(value, threshold, weight, evidence, label) {
  const n = Number(value || 0);
  if (n < threshold) return 0;
  evidence.push(`${label}: ${n}`);
  return Math.max(1, Math.floor(n / threshold)) * weight;
}

function pathCue(pathname, fragments, score, evidence, label) {
  const p = String(pathname || '').toLowerCase();
  if (!p) return 0;
  for (const f of fragments) { if (p.includes(f)) { evidence.push(`${label}: ${f}`); return score; } }
  return 0;
}

function pickTop(m) {
  const rows = Object.entries(m).sort((a, b) => b[1] - a[1]);
  const [key, score] = rows[0] || ['webapp', 0];
  const next = rows[1]?.[1] ?? 0;
  return { key, score, next, gap: score - next };
}

function confidenceLvl(r) {
  if (r.score >= 5 && r.gap >= 1.4) return 'high';
  if (r.score >= 2.4 && r.gap >= 0.5) return 'medium';
  return 'low';
}

function lowerConf(a, b) {
  const ranks = { low: 0, medium: 1, high: 2 };
  return ranks[a] <= ranks[b] ? a : b;
}

function summarizeComponents(components) {
  return components.filter(c => c.count > 0).sort((a, b) => b.count - a.count).slice(0, 7);
}

function dedupeByValue(rows) {
  const byVal = new Map();
  for (const r of rows) {
    const existing = byVal.get(r.value);
    if (!existing || r.usage > existing.usage) byVal.set(r.value, r);
  }
  return [...byVal.values()];
}

function topEntries(map, limit) {
  return [...map.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count).slice(0, limit);
}

function toTokens(values, names, prefix, useNumeric = false, unit = 'px') {
  return values.map((v, i) => ({ token: `${prefix}.${useNumeric ? i + 1 : names[i] || `step${i+1}`}`, value: `${v}${unit}`, usage: 0 }));
}

function rankTokens(map, prefix, keepRaw = false) {
  return topEntries(map, 4).map((e, i) => ({ token: `${prefix}.${i + 1}`, value: keepRaw ? e.key : String(e.key).replace(/\s+/g, ' '), usage: e.count }));
}

function sortKeys(map) {
  return [...map.keys()].map(Number).filter(isFinite).sort((a, b) => a - b);
}

function inc(map, key) { map.set(key, (map.get(key) || 0) + 1); }

function parseDuration(value) {
  if (!value) return null;
  const first = String(value).split(',')[0].trim();
  if (!first) return null;
  if (first.endsWith('ms')) { const n = parseFloat(first); return isFinite(n) ? Math.round(n * 10) / 10 : null; }
  if (first.endsWith('s')) { const n = parseFloat(first); return isFinite(n) ? Math.round(n * 1000 * 10) / 10 : null; }
  return null;
}

function normalizeFontStack(value) {
  if (!value) return '';
  return value.split(',').map(s => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean).join(', ');
}

function toCanonical(value) {
  if (!value) return null;
  const raw = String(value).trim().toLowerCase();
  if (!raw || raw === 'transparent' || raw === 'rgba(0, 0, 0, 0)') return null;
  if (raw.startsWith('#')) return raw;
  const m = raw.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (m) {
    const [r, g, b] = [m[1], m[2], m[3]].map(x => Math.max(0, Math.min(255, Math.round(Number(x)))));
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  return raw;
}
