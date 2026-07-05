import { NextResponse } from 'next/server';
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { extractAll } from '@/lib/extractor';
import { normalizeExtractedStyles } from '@/lib/normalize';
import { generateDesignMarkdown } from '@/lib/generate-design';
import { generateSkillMarkdown } from '@/lib/generate-skill';
import { validateMarkdownOutput } from '@/lib/validate';

async function findChrome() {
  // 1. Explicit env var
  if (process.env.PUPPETEER_EXECUTABLE_PATH && existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  // 2. Common system paths (check before @sparticuz/chromium since that ships a Linux binary)
  const systemPaths = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/snap/bin/chromium',
  ];
  for (const p of systemPaths) {
    if (existsSync(p)) return p;
  }

  // 3. Serverless (Vercel, AWS Lambda) — @sparticuz/chromium provides a Linux binary
  try {
    const { default: Chromium } = await import('@sparticuz/chromium');
    const p = await Chromium.executablePath();
    if (p && existsSync(p)) return p;
  } catch {}

  return null;
}

function getLaunchArgs() {
  return [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--single-process',
  ];
}

export async function POST(request) {
  let browser;
  try {
    const { url, mode } = await request.json();
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ ok: false, error: 'URL is required' }, { status: 400 });
    }

    const targetUrl = url.startsWith('http') ? url : `https://${url}`;

    const chromePath = await findChrome();
    if (!chromePath) {
      return NextResponse.json({
        ok: false,
        error: 'Chrome/Chromium not found. Set PUPPETEER_EXECUTABLE_PATH env var, '
          + 'or for local dev run: npx puppeteer browsers install chrome',
      }, { status: 500 });
    }

    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: getLaunchArgs(),
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 500));
    try { await page.evaluate('document.fonts.ready'); } catch {}

    const payload = await page.evaluate(extractAll);
    const normalized = normalizeExtractedStyles(payload);

    const context = { normalized, metadata: {} };
    const markdown = mode === 'skill'
      ? generateSkillMarkdown(context)
      : generateDesignMarkdown(context);

    const filename = mode === 'skill' ? 'SKILL.md' : 'DESIGN.md';
    const validation = validateMarkdownOutput(mode || 'design', markdown);

    return NextResponse.json({
      ok: true,
      markdown,
      filename,
      normalized: {
        colorPalette: normalized.colorPalette,
        typographyScale: normalized.typographyScale,
        spacingScale: normalized.spacingScale,
        sampledElements: normalized.sampledElements,
        totalElements: normalized.totalElements,
        diagnostics: normalized.diagnostics,
      },
      validation,
      stats: {
        colors: normalized.colorPalette.length,
        fonts: normalized.typographyScale.length,
        spacing: normalized.spacingScale.length,
        elements: normalized.sampledElements,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  } finally {
    if (browser) await browser.close();
  }
}
