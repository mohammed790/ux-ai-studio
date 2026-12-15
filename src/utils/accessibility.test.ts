import { describe, expect, it } from 'vitest';
import { calculateContrast, exportDesignTokensJson, runUXAudit } from './accessibility';

describe('UX-AI Studio WCAG & Heuristic Engine', () => {
  it('calculates exact WCAG contrast ratio for black on white', () => {
    const report = calculateContrast('#000000', '#FFFFFF');
    expect(report.ratio).toBe(21);
    expect(report.grade).toBe('AAA');
    expect(report.aaNormal).toBe(true);
    expect(report.aaaNormal).toBe(true);
  });

  it('flags low-contrast combinations as Fail', () => {
    const report = calculateContrast('#475569', '#334155');
    expect(report.aaNormal).toBe(false);
    expect(report.grade).toBe('Fail');
  });

  it('scores an accessible, well-structured UI design at 100', () => {
    const result = runUXAudit({
      surfaceHex: '#0B1120',
      textHex: '#F8FAFC',
      accentHex: '#38BDF8',
      accentTextHex: '#0B1120',
      bodyFontSizePx: 16,
      tapTargetPx: 44,
      hasFocusRings: true,
      hasLoadingStates: true,
      hasErrorRecovery: true,
      maxNavItems: 5,
    });

    expect(result.score).toBe(100);
    expect(result.findings.every((f) => f.severity === 'pass')).toBe(true);
  });

  it('deducts points and reports actionable findings for UX/a11y violations', () => {
    const result = runUXAudit({
      surfaceHex: '#1E293B',
      textHex: '#475569',
      accentHex: '#38BDF8',
      accentTextHex: '#E0F2FE',
      bodyFontSizePx: 12,
      tapTargetPx: 32,
      hasFocusRings: false,
      hasLoadingStates: false,
      hasErrorRecovery: false,
      maxNavItems: 10,
    });

    expect(result.score).toBeLessThan(40);
    expect(result.findings.some((f) => f.severity === 'critical')).toBe(true);
  });

  it('exports valid W3C-style Design Tokens JSON', () => {
    const raw = exportDesignTokensJson({
      surfaceHex: '#0B1120',
      textHex: '#F8FAFC',
      accentHex: '#38BDF8',
      accentTextHex: '#0B1120',
      bodyFontSizePx: 16,
      tapTargetPx: 44,
      hasFocusRings: true,
      hasLoadingStates: true,
      hasErrorRecovery: true,
      maxNavItems: 5,
    });
    const parsed = JSON.parse(raw);
    expect(parsed.color.surface.$value).toBe('#0B1120');
    expect(parsed.typography.bodySize.$value).toBe('16px');
  });
});
