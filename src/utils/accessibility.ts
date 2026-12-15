export interface RGB { r: number; g: number; b: number; }
export interface ContrastReport {
  ratio: number; aaNormal: boolean; aaLarge: boolean; aaaNormal: boolean; aaaLarge: boolean;
  grade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
}
export interface UXAuditInput {
  surfaceHex: string; textHex: string; accentHex: string; accentTextHex: string;
  bodyFontSizePx: number; tapTargetPx: number; hasFocusRings: boolean;
  hasLoadingStates: boolean; hasErrorRecovery: boolean; maxNavItems: number;
}
export interface AuditFinding {
  id: string; heuristic: string; severity: 'pass' | 'warning' | 'critical';
  title: string; recommendation: string;
}
export interface UXAuditResult {
  score: number; textContrast: ContrastReport; accentContrast: ContrastReport; findings: AuditFinding[];
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '').trim();
  const expanded = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(expanded.slice(0, 2), 16),
    g: parseInt(expanded.slice(2, 4), 16),
    b: parseInt(expanded.slice(4, 6), 16),
  };
}

export function relativeLuminance({ r, g, b }: RGB): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function calculateContrast(fgHex: string, bgHex: string): ContrastReport {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  const ratio = Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
  const aaNormal = ratio >= 4.5, aaLarge = ratio >= 3.0, aaaNormal = ratio >= 7.0, aaaLarge = ratio >= 4.5;
  const grade = aaaNormal ? 'AAA' : aaNormal ? 'AA' : aaLarge ? 'AA Large' : 'Fail';
  return { ratio, aaNormal, aaLarge, aaaNormal, aaaLarge, grade };
}

export function runUXAudit(input: UXAuditInput): UXAuditResult {
  const textContrast = calculateContrast(input.textHex, input.surfaceHex);
  const accentContrast = calculateContrast(input.accentTextHex, input.accentHex);
  const findings: AuditFinding[] = [];
  let score = 100;

  if (!textContrast.aaNormal) {
    score -= 25;
    findings.push({ id: 'text-contrast', heuristic: 'WCAG 2.1 · Color Contrast (1.4.3)', severity: 'critical', title: `Body text contrast (${textContrast.ratio}:1) is below WCAG AA (4.5:1)`, recommendation: 'Darken surface or lighten foreground text until contrast reaches at least 4.5:1.' });
  } else {
    findings.push({ id: 'text-contrast', heuristic: 'WCAG 2.1 · Color Contrast (1.4.3)', severity: 'pass', title: `Body text passes WCAG ${textContrast.grade} (${textContrast.ratio}:1)`, recommendation: 'Strong legibility across desktop and mobile displays.' });
  }

  if (!accentContrast.aaNormal) {
    score -= 18;
    findings.push({ id: 'cta-contrast', heuristic: 'Visual Hierarchy & Primary CTA Clarity', severity: 'critical', title: `Primary CTA contrast (${accentContrast.ratio}:1) fails WCAG AA`, recommendation: 'Switch button text to deep slate (#0B1120) or pure white (#FFFFFF).' });
  } else {
    findings.push({ id: 'cta-contrast', heuristic: 'Visual Hierarchy & Primary CTA Clarity', severity: 'pass', title: `Primary CTA passes WCAG ${accentContrast.grade} (${accentContrast.ratio}:1)`, recommendation: 'Primary buttons stand out clearly against the surface.' });
  }

  if (input.bodyFontSizePx < 14) {
    score -= 12;
    findings.push({ id: 'typography', heuristic: 'Readability & Ergonomics', severity: 'warning', title: `Body font size (${input.bodyFontSizePx}px) is cramped`, recommendation: 'Use at least 16px body text (14px minimum for dense tables).' });
  } else {
    findings.push({ id: 'typography', heuristic: 'Readability & Ergonomics', severity: 'pass', title: `Comfortable base typography (${input.bodyFontSizePx}px)`, recommendation: 'Maintains crisp scanning rhythm across viewports.' });
  }

  if (input.tapTargetPx < 44) {
    score -= 12;
    findings.push({ id: 'tap-target', heuristic: 'Fitts’s Law & Touch Accessibility (2.5.5)', severity: 'warning', title: `Interactive touch target (${input.tapTargetPx}px) is below 44×44px`, recommendation: 'Increase minimum button height to 44px for effortless interaction.' });
  } else {
    findings.push({ id: 'tap-target', heuristic: 'Fitts’s Law & Touch Accessibility (2.5.5)', severity: 'pass', title: `Touch target size (${input.tapTargetPx}px) meets 44px standard`, recommendation: 'Controls are comfortable across touch and mouse inputs.' });
  }

  if (!input.hasFocusRings) { score -= 12; findings.push({ id: 'focus', heuristic: 'Keyboard Navigation (WCAG 2.4.7)', severity: 'critical', title: 'Visible keyboard focus indicators are disabled', recommendation: 'Enable high-contrast focus-visible rings.' }); }
  if (!input.hasLoadingStates) { score -= 10; findings.push({ id: 'visibility', heuristic: 'Nielsen #1 · Visibility of System Status', severity: 'warning', title: 'Missing optimistic or skeleton loading feedback', recommendation: 'Provide instant skeleton loaders or optimistic transitions.' }); }
  if (!input.hasErrorRecovery) { score -= 10; findings.push({ id: 'errors', heuristic: 'Nielsen #9 · Error Recognition & Recovery', severity: 'warning', title: 'No inline recovery actions for failed states', recommendation: 'Add plain-language diagnostics and one-click retry/undo actions.' }); }
  if (input.maxNavItems > 7) { score -= 8; findings.push({ id: 'ia', heuristic: 'Information Architecture · Miller’s Law', severity: 'warning', title: `Top navigation has ${input.maxNavItems} links (cognitive overload)`, recommendation: 'Group top-level navigation into 5–7 destinations.' }); }

  return { score: Math.max(0, Math.min(100, score)), textContrast, accentContrast, findings };
}

export function exportDesignTokensJson(input: UXAuditInput): string {
  return JSON.stringify({
    $schema: 'https://tr.designtokens.org/format/',
    color: {
      surface: { $value: input.surfaceHex, $type: 'color' },
      foreground: { $value: input.textHex, $type: 'color' },
      accent: { $value: input.accentHex, $type: 'color' },
      accentForeground: { $value: input.accentTextHex, $type: 'color' },
    },
    typography: { bodySize: { $value: `${input.bodyFontSizePx}px`, $type: 'dimension' } },
    accessibility: { minTapTarget: { $value: `${input.tapTargetPx}px`, $type: 'dimension' }, focusRings: { $value: input.hasFocusRings, $type: 'boolean' } },
  }, null, 2);
}
