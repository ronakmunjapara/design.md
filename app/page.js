'use client';
import { useState, useCallback } from 'react';

const MODE_LABELS = { design: 'DESIGN.md', skill: 'SKILL.md' };

/* ── Icons ── */

const IconSparkle = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5Z" />
  </svg>
);

const IconGlobe = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const IconDownload = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const IconCopy = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const IconRefresh = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

const IconChevron = ({ open }) => (
  <svg className={`help-chevron ${open ? 'open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const IconPalette = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13.5" cy="6.5" r="0.5" fill="var(--accent)"/><circle cx="17.5" cy="10.5" r="0.5" fill="var(--accent)"/><circle cx="8.5" cy="7.5" r="0.5" fill="var(--accent)"/>
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.4-.3-.4-.5-.9-.5-1.4 0-1.1.9-2 2-2h2.5c2.8 0 5-2.2 5-5 0-4.4-4.5-8-10-8z"/>
  </svg>
);

const IconTypography = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" /><line x1="12" y1="4" x2="12" y2="20" />
  </svg>
);

const IconLayers = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 22 8.5 12 15 2 8.5" /><polyline points="2 15.5 12 22 22 15.5" /><polyline points="2 11.5 12 18 22 11.5" />
  </svg>
);

const IconRobot = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /><line x1="8" y1="16" x2="8" y2="16" /><line x1="16" y1="16" x2="16" y2="16" />
  </svg>
);

const IconGitHub = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
);

const IconChrome = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" /><line x1="21.17" y1="8" x2="12" y2="8" /><line x1="3.95" y1="6.06" x2="8.54" y2="14" /><line x1="10.88" y1="21.94" x2="15.46" y2="14" />
  </svg>
);

/* ── Feature Data ── */

const FEATURES = [
  { icon: <IconPalette />, title: 'Color Palette', desc: 'Extract every unique color from computed styles — text, backgrounds, borders, and focus rings — automatically converted to hex.' },
  { icon: <IconTypography />, title: 'Typography Scale', desc: 'Capture font families, sizes, weights, line heights, and letter spacing from up to 400 visible DOM elements.' },
  { icon: <IconLayers />, title: 'Spacing & Tokens', desc: 'Detect margin, padding, border-radius, box-shadow, and motion values. All normalized into semantic token sets.' },
  { icon: <IconRobot />, title: 'AI-Ready Output', desc: 'Generate DESIGN.md (design spec) or SKILL.md (AI agent skill) — consumable by Claude, Cursor, Copilot, and more.' },
];

const HOW_STEPS = [
  { title: 'Enter a URL', desc: 'Paste any public website URL. The tool uses a headless browser to render the page just like Chrome would.' },
  { title: 'Extract Tokens', desc: 'Computed CSS styles are scraped from visible elements — colors, typography, spacing, shadows, and motion are captured.' },
  { title: 'Generate Markdown', desc: 'Raw values are normalized into semantic tokens and assembled into a structured DESIGN.md or SKILL.md file.' },
];

const HERO_STATS = [
  { value: '6', label: 'Token Types' },
  { value: '400', label: 'Elements Sampled' },
  { value: '2', label: 'Output Formats' },
  { value: '8', label: 'AI Tools Supported' },
];

/* ── Page ── */

export default function Page() {
  const [mode, setMode] = useState('design');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [markdown, setMarkdown] = useState('');
  const [filename, setFilename] = useState('');
  const [stats, setStats] = useState(null);
  const [colorPalette, setColorPalette] = useState(null);
  const [diagnostics, setDiagnostics] = useState(null);
  const [validation, setValidation] = useState(null);
  const [error, setError] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [showTool, setShowTool] = useState(false);

  const runExtraction = useCallback(async () => {
    if (!url.trim()) { setError('Enter a URL first.'); return; }
    setLoading(true);
    setError('');
    setMarkdown('');
    setStats(null);
    setColorPalette(null);
    setDiagnostics(null);
    setValidation(null);

    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), mode })
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Extraction failed');

      setMarkdown(data.markdown);
      setFilename(data.filename);
      setStats(data.stats);
      setColorPalette(data.normalized?.colorPalette || null);
      setDiagnostics(data.normalized?.diagnostics || null);
      setValidation(data.validation);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [url, mode]);

  const handleCopy = useCallback(async () => {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(markdown);
      const btn = document.getElementById('copyBtn');
      if (btn) { btn.textContent = 'Copied!'; setTimeout(() => btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy', 2000); }
    } catch (e) { setError('Copy failed'); }
  }, [markdown]);

  const handleDownload = useCallback(() => {
    if (!markdown || !filename) return;
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }, [markdown, filename]);

  const scrollToTool = () => {
    setShowTool(true);
    setTimeout(() => {
      document.getElementById('tool-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const issues = validation
    ? [...(validation.errors || []), ...(validation.warnings || [])]
    : [];

  const hasResult = stats !== null;

  return (
    <>
      {/* ── Nav ── */}
      <nav className="nav">
        <div className="nav-inner">
          <a href="#" className="nav-brand">
            <span className="nav-brand-dot" />
            DESIGN.md
          </a>
          <ul className="nav-links">
            <li><a href="#features">Features</a></li>
            <li><a href="#how">How it works</a></li>
            <li><a href="https://github.com/RonakMunjapara/Designmdchromeextension" target="_blank" rel="noreferrer">Chrome Extension</a></li>
            <li><a href="#tool-section" className="nav-cta" onClick={(e) => { e.preventDefault(); scrollToTool(); }}>Try it now</a></li>
          </ul>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-label">
          <span className="hero-label-dot" />
          Now available as a web app
        </div>
        <h1>
          Extract design tokens<br />
          <span className="gradient">from any website</span>
        </h1>
        <p>
          Reverse-engineer design systems in seconds. Colors, typography, spacing, shadows, and motion — all normalized into AI-ready markdown.
        </p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={scrollToTool}>
            <IconSparkle /> Try it now
          </button>
          <a href="#features" className="btn btn-secondary">
            Learn more
          </a>
        </div>
        <div className="hero-stats-row">
          {HERO_STATS.map((s, i) => (
            <div className="hero-stat" key={i}>
              <div className="hero-stat-value">{s.value}</div>
              <div className="hero-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="features-section">
        <div className="section section-header">
          <h2>Everything you need to <span className="gradient">decode any design</span></h2>
          <p>From color palettes to motion curves — the same extraction engine that powers the Chrome extension, now in your browser.</p>
        </div>
        <div className="section features-grid">
          {FEATURES.map((f, i) => (
            <div className="feature-card fade-in" key={i}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how" className="how-section">
        <div className="section section-header">
          <h2>How it <span className="gradient">works</span></h2>
          <p>Three simple steps from any URL to a complete design system document.</p>
        </div>
        <div className="section how-grid">
          {HOW_STEPS.map((s, i) => (
            <div className="how-step" key={i}>
              <div className="how-step-num">{i + 1}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Tool Section ── */}
      <section id="tool-section" className="tool-section">
        <div className="section tool-section-title">
          <h2>Try it now</h2>
          <p>Enter any public URL and extract its design tokens instantly.</p>
        </div>
        <div className="tool-card">
          {/* Mode Toggle */}
          <div className="mode-toggle">
            {['design', 'skill'].map((m) => (
              <button
                key={m}
                className={`mode-btn ${mode === m ? 'is-active' : ''}`}
                onClick={() => { setMode(m); setMarkdown(''); setStats(null); setColorPalette(null); setDiagnostics(null); setValidation(null); }}
              >
                {MODE_LABELS[m]}
              </button>
            ))}
          </div>

          {/* URL Input */}
          <div className="input-card">
            <div className="input-row">
              <IconGlobe />
              <input
                type="text"
                placeholder="e.g. https://vercel.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') runExtraction(); }}
                disabled={loading}
              />
              <button className="input-extract-btn" onClick={runExtraction} disabled={loading}>
                {loading ? <><span className="spinner" /> Extracting</> : 'Extract'}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && <div className="banner banner-error fade-in">Error: {error}</div>}

          {/* Loading (replacing results) */}
          {loading && !hasResult && (
            <div className="preview-empty fade-in">
              <div style={{ width: 28, height: 28, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.5s linear infinite' }} />
              <span>Extracting design tokens from <strong>{url.trim()}</strong>...</span>
            </div>
          )}

          {/* Stats Grid */}
          {stats && (
            <div className="stats-grid fade-in">
              <div className="stat-card colors">
                <div className="stat-number">{stats.colors}</div>
                <div className="stat-label">Colors</div>
              </div>
              <div className="stat-card fonts">
                <div className="stat-number">{stats.fonts}</div>
                <div className="stat-label">Font Sizes</div>
              </div>
              <div className="stat-card spacing">
                <div className="stat-number">{stats.spacing}</div>
                <div className="stat-label">Spacing</div>
              </div>
              <div className="stat-card elements">
                <div className="stat-number">{stats.elements}</div>
                <div className="stat-label">Elements</div>
              </div>
            </div>
          )}

          {/* Color Swatches */}
          {colorPalette && colorPalette.length > 0 && (
            <div className="swatch-section fade-in">
              <div className="swatch-section-title">Extracted Color Palette</div>
              <div className="swatch-row">
                {colorPalette.map((c, i) => (
                  <div key={i} className="swatch" title={`${c.token} — used ${c.usage} times`}>
                    <div className="swatch-dot" style={{ backgroundColor: c.value }} />
                    <span className="swatch-value">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Diagnostics */}
          {diagnostics && diagnostics.length > 0 && (
            <div className="diag-box fade-in">
              <ul>{diagnostics.map((d, i) => <li key={i}>{d}</li>)}</ul>
            </div>
          )}

          {/* Toolbar */}
          {hasResult && (
            <div className="toolbar fade-in">
              <button id="copyBtn" className="toolbar-btn" onClick={handleCopy}>
                <IconCopy /> Copy
              </button>
              <button className="toolbar-btn" onClick={handleDownload}>
                <IconDownload /> Download
              </button>
              <button className="toolbar-btn" onClick={runExtraction} disabled={loading}>
                <IconRefresh /> Refresh
              </button>
              <span className="spacer" />
              <div className="banner-success" style={{ padding: '5px 12px', margin: 0, fontSize: 12 }}>
                Generated {filename}
              </div>
            </div>
          )}

          {/* Preview */}
          {markdown ? (
            <div className="fade-in">
              <textarea className="preview" value={markdown} readOnly />
            </div>
          ) : !loading && (
            <div className="preview-empty">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span>Your {MODE_LABELS[mode]} will appear here</span>
            </div>
          )}

          {/* Issues */}
          {issues.length > 0 && (
            <div className="diag-box fade-in" style={{ marginTop: 12 }}>
              <ul>{issues.map((issue, i) => <li key={i}>{issue}</li>)}</ul>
            </div>
          )}

          {/* Help */}
          <div className="help-panel fade-in">
            <div className="help-header" onClick={() => setHelpOpen(!helpOpen)}>
              <h3>How it works</h3>
              <IconChevron open={helpOpen} />
            </div>
            {helpOpen && (
              <div className="help-body">
                <ol>
                  <li><strong>Style extraction.</strong> A headless browser renders the page and scrapes typography, colors, spacing, radius, shadows, and motion from up to 400 visible elements using <code>window.getComputedStyle()</code>.</li>
                  <li><strong>Token normalization.</strong> Raw CSS values are deduplicated and grouped into semantic token sets.</li>
                  <li><strong>Site profiling.</strong> URL patterns, metadata, headings, and CTAs are analyzed to infer audience and product surface.</li>
                  <li><strong>Markdown assembly.</strong> Content is assembled into {MODE_LABELS[mode]} with mission, brand, foundations, accessibility, rules, and quality gates.</li>
                  <li><strong>Validation.</strong> The output is checked against required headings, WCAG 2.2 AA targets, and wording standards.</li>
                </ol>
                <p>Also available as a <a href="https://github.com/RonakMunjapara/Designmdchromeextension" target="_blank" rel="noreferrer">Chrome extension</a> with Quick Install for Claude Code, Cursor, opencode, Kiro, Windsurf, Copilot, and more.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="footer-brand-dot" />
            DESIGN.md Extractor
          </div>
          <div className="footer-links">
            <a className="footer-link" href="https://github.com/RonakMunjapara/Designmdchromeextension" target="_blank" rel="noreferrer">
              <IconGitHub /> GitHub
            </a>
            <a className="footer-link" href="https://github.com/RonakMunjapara/Designmdchromeextension/issues" target="_blank" rel="noreferrer">
              <IconChrome /> Chrome Extension
            </a>
            <span className="footer-author">
              Created by <a href="https://github.com/RonakMunjapara" target="_blank" rel="noreferrer">Ronak Munjapara</a>
            </span>
            <span className="footer-badge">MIT License</span>
          </div>
        </div>
      </footer>
    </>
  );
}
