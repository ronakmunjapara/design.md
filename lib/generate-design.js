export function generateDesignMarkdown(context) {
  const { normalized, metadata = {} } = context;
  const siteProfile = normalized.siteProfile || {};
  const systemName = metadata.systemName || inferName(normalized.source?.title);
  const brand = metadata.brand || systemName;
  const url = normalized.source?.url || 'Unknown URL';
  const audience = metadata.audience || siteProfile.audience || 'website visitors and product users';
  const surface = metadata.productSurface || siteProfile.productSurface || 'web app';

  const visualStyle = inferStyle(normalized);
  const mainFont = formatFont(normalized.mainFontStyle);
  const typographyScale = join(normalized.typographyScale, 8);
  const colors = join(normalized.colorPalette, 10);
  const spacing = join(normalized.spacingScale, 8);
  const extras = joinGroups([normalized.radiusTokens, normalized.shadowTokens, normalized.motionDurationTokens], 8);
  const compNotes = normalized.componentHints.map(c => `${c.type} (${c.count})`).join(', ');
  const diagNote = normalized.diagnostics.length ? `\n- Extraction diagnostics: ${normalized.diagnostics.join(' ')}` : '';

  return `# ${systemName}

## Mission
Create implementation-ready, token-driven UI guidance for ${brand} that is optimized for consistency, accessibility, and fast delivery across ${surface}.

## Brand
- Product/brand: ${brand}
- URL: ${url}
- Audience: ${audience}
- Product surface: ${surface}

## Style Foundations
- Visual style: ${visualStyle}
- Main font style: ${mainFont}
- Typography scale: ${typographyScale}
- Color palette: ${colors}
- Spacing scale: ${spacing}
- Radius/shadow/motion tokens: ${extras}

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
Concise, confident, implementation-focused.

## Rules: Do
- Use semantic tokens, not raw hex values, in component guidance.
- Every component must define states for default, hover, focus-visible, active, disabled, loading, and error.
- Component behavior should specify responsive and edge-case handling.
- Interactive components must document keyboard, pointer, and touch behavior.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.
- Do not ship component guidance without explicit state rules.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and semantic tokens.
3. Define component anatomy, variants, interactions, and state behavior.
4. Add accessibility acceptance criteria with pass/fail checks.
5. Add anti-patterns, migration notes, and edge-case handling.
6. End with a QA checklist.

## Required Output Structure
- Context and goals.
- Design tokens and foundations.
- Component-level rules (anatomy, variants, states, responsive behavior).
- Accessibility requirements and testable acceptance criteria.
- Content and tone standards with examples.
- Anti-patterns and prohibited implementations.
- QA checklist.

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.
- Include known page component density: ${compNotes || 'not enough evidence from extraction'}.
${diagNote}

## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Teams should prefer system consistency over local visual exceptions.
`;
}

function inferName(title) {
  if (!title) return 'Extracted Design System';
  return title.replace(/\s*\|\s*.*/g, '').replace(/\s*-\s*.*/g, '').trim() || 'Extracted Design System';
}

function inferStyle(normalized) {
  const cc = normalized.colorPalette.length;
  const sc = normalized.spacingScale.length;
  if (cc >= 8 && sc >= 6) return 'structured, tokenized, content-first';
  if (cc >= 5) return 'clean, functional, implementation-oriented';
  return 'minimal, utility-first, accessibility-prioritized';
}

function formatFont(f) {
  if (!f || !f.familyStack) return 'No reliable primary font family detected from computed styles.';
  return [
    `\`font.family.primary=${f.primaryFamily || f.familyStack}\``,
    f.familyStack ? `\`font.family.stack=${f.familyStack}\`` : '',
    f.size ? `\`font.size.base=${f.size}\`` : '',
    f.weight ? `\`font.weight.base=${f.weight}\`` : '',
    f.lineHeight ? `\`font.lineHeight.base=${f.lineHeight}\`` : ''
  ].filter(Boolean).join(', ');
}

function join(rows, limit) {
  if (!rows || rows.length === 0) return 'No reliable extraction yet; teams should define explicit semantic tokens manually.';
  return rows.slice(0, limit).map(r => `\`${r.token}=${r.value}\``).join(', ');
}

function joinGroups(groups, limit) {
  const lines = groups.filter(g => g && g.length > 0).map(g => g.slice(0, limit).map(r => `\`${r.token}=${r.value}\``).join(', '));
  if (lines.length === 0) return 'No reliable extraction yet; motion and shape tokens should be defined manually.';
  return lines.join(' | ');
}
