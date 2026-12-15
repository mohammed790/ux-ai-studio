import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  Palette,
  ShieldAlert,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { exportDesignTokensJson, runUXAudit, type UXAuditInput } from './utils/accessibility';

const PRESETS: Record<string, { label: string; config: UXAuditInput }> = {
  obsidian: {
    label: 'Obsidian SaaS (AAA)',
    config: {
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
    },
  },
  editorial: {
    label: 'Editorial Light (AAA)',
    config: {
      surfaceHex: '#F8FAFC',
      textHex: '#0F172A',
      accentHex: '#4F46E5',
      accentTextHex: '#FFFFFF',
      bodyFontSizePx: 16,
      tapTargetPx: 48,
      hasFocusRings: true,
      hasLoadingStates: true,
      hasErrorRecovery: true,
      maxNavItems: 6,
    },
  },
  broken: {
    label: 'Legacy Audit (Needs Fix)',
    config: {
      surfaceHex: '#1E293B',
      textHex: '#64748B',
      accentHex: '#38BDF8',
      accentTextHex: '#FFFFFF',
      bodyFontSizePx: 12,
      tapTargetPx: 34,
      hasFocusRings: false,
      hasLoadingStates: false,
      hasErrorRecovery: false,
      maxNavItems: 9,
    },
  },
};

export default function App() {
  const [config, setConfig] = useState<UXAuditInput>(PRESETS.obsidian.config);
  const [copied, setCopied] = useState(false);

  const audit = useMemo(() => runUXAudit(config), [config]);
  const tokensJson = useMemo(() => exportDesignTokensJson(config), [config]);

  const handleAutoFix = () => {
    setConfig((prev) => ({
      ...prev,
      textHex: prev.surfaceHex.toLowerCase() === '#f8fafc' ? '#0F172A' : '#F8FAFC',
      accentTextHex: '#0B1120',
      bodyFontSizePx: Math.max(16, prev.bodyFontSizePx),
      tapTargetPx: Math.max(44, prev.tapTargetPx),
      hasFocusRings: true,
      hasLoadingStates: true,
      hasErrorRecovery: true,
      maxNavItems: Math.min(6, prev.maxNavItems),
    }));
  };

  const handleCopyTokens = async () => {
    await navigator.clipboard.writeText(tokensJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 via-indigo-500 to-fuchsia-500 text-slate-950">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">UX-AI Studio</h1>
              <p className="text-xs text-slate-400">
                WCAG 2.1 Accessibility Engine · Nielsen Heuristic Critique · Design Tokens
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                type="button"
                onClick={() => setConfig(preset.config)}
                className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-sky-500/50 hover:text-white cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleAutoFix}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-400 cursor-pointer"
            >
              <Wand2 className="h-3.5 w-3.5" />
              AI Auto-Fix
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-12">
        <section className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Palette className="h-4 w-4 text-sky-400" />
            Design System Parameters
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {(
              [
                ['surfaceHex', 'Surface'],
                ['textHex', 'Foreground'],
                ['accentHex', 'Primary Accent'],
                ['accentTextHex', 'CTA Text'],
              ] as const
            ).map(([field, label]) => (
              <label key={field} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <span className="block text-slate-400">{label}</span>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="color"
                    value={config[field]}
                    onChange={(e) => setConfig((c) => ({ ...c, [field]: e.target.value }))}
                    className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span className="font-mono text-slate-200 uppercase">{config[field]}</span>
                </div>
              </label>
            ))}
          </div>

          <div className="space-y-3 text-xs">
            <label className="block">
              <div className="flex justify-between text-slate-300">
                <span>Body Typography</span>
                <span className="font-mono text-sky-400">{config.bodyFontSizePx}px</span>
              </div>
              <input
                type="range"
                min={11}
                max={20}
                value={config.bodyFontSizePx}
                onChange={(e) => setConfig((c) => ({ ...c, bodyFontSizePx: Number(e.target.value) }))}
                className="mt-1 w-full accent-sky-400"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-slate-300">
                <span>Min Tap Target</span>
                <span className="font-mono text-sky-400">{config.tapTargetPx}px</span>
              </div>
              <input
                type="range"
                min={28}
                max={56}
                value={config.tapTargetPx}
                onChange={(e) => setConfig((c) => ({ ...c, tapTargetPx: Number(e.target.value) }))}
                className="mt-1 w-full accent-sky-400"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-slate-300">
                <span>Top-Level Nav Links</span>
                <span className="font-mono text-sky-400">{config.maxNavItems}</span>
              </div>
              <input
                type="range"
                min={3}
                max={12}
                value={config.maxNavItems}
                onChange={(e) => setConfig((c) => ({ ...c, maxNavItems: Number(e.target.value) }))}
                className="mt-1 w-full accent-sky-400"
              />
            </label>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-4 text-xs">
            {(
              [
                ['hasFocusRings', 'Keyboard Focus-Visible Rings'],
                ['hasLoadingStates', 'Optimistic & Skeleton Loading States'],
                ['hasErrorRecovery', 'Inline Error Recovery & Undo'],
              ] as const
            ).map(([field, label]) => (
              <label key={field} className="flex items-center justify-between rounded-xl bg-slate-950/60 px-3 py-2.5 cursor-pointer">
                <span className="text-slate-300">{label}</span>
                <input
                  type="checkbox"
                  checked={config[field]}
                  onChange={(e) => setConfig((c) => ({ ...c, [field]: e.target.checked }))}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-6 lg:col-span-8">
          <div className="grid gap-6 md:grid-cols-12">
            <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/60 p-6 md:col-span-5">
              <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                UX &amp; a11y Readiness Score
              </span>
              <div className="my-4 flex items-baseline gap-2">
                <span
                  className={`text-6xl font-extrabold ${
                    audit.score >= 85 ? 'text-emerald-400' : audit.score >= 60 ? 'text-amber-400' : 'text-rose-400'
                  }`}
                >
                  {audit.score}
                </span>
                <span className="text-lg text-slate-500">/ 100</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <span className="block text-slate-400">Text Contrast</span>
                  <strong className="font-mono text-white">
                    {audit.textContrast.ratio}:1 ({audit.textContrast.grade})
                  </strong>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <span className="block text-slate-400">CTA Contrast</span>
                  <strong className="font-mono text-white">
                    {audit.accentContrast.ratio}:1 ({audit.accentContrast.grade})
                  </strong>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 md:col-span-7">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase">
                <Eye className="h-3.5 w-3.5 text-sky-400" />
                Live Component Preview
              </div>
              <div
                className="rounded-2xl border border-slate-700/60 p-5 transition"
                style={{ backgroundColor: config.surfaceHex, color: config.textHex }}
              >
                <h2 className="text-lg font-bold">Checkout Summary</h2>
                <p className="mt-1 opacity-90" style={{ fontSize: `${config.bodyFontSizePx}px` }}>
                  Review your subscription plan and confirm instant activation with zero downtime.
                </p>
                <button
                  type="button"
                  className={`mt-4 rounded-xl px-5 font-semibold transition cursor-pointer ${
                    config.hasFocusRings ? 'focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none' : ''
                  }`}
                  style={{
                    backgroundColor: config.accentHex,
                    color: config.accentTextHex,
                    minHeight: `${config.tapTargetPx}px`,
                  }}
                >
                  Confirm &amp; Continue
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-sm font-bold text-white">Heuristic &amp; Accessibility Findings</h2>
            <div className="mt-4 space-y-3">
              {audit.findings.map((finding) => (
                <div
                  key={finding.id}
                  className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-xs"
                >
                  {finding.severity === 'pass' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : finding.severity === 'warning' ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <div>
                    <span className="font-mono text-[11px] text-slate-400">{finding.heuristic}</span>
                    <p className="mt-0.5 text-sm font-semibold text-white">{finding.title}</p>
                    <p className="mt-1 text-slate-400">{finding.recommendation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Design System Tokens (W3C JSON)</h2>
              <button
                type="button"
                onClick={handleCopyTokens}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? 'Copied!' : 'Copy JSON'}
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-sky-300">
              {tokensJson}
            </pre>
          </div>
        </section>
      </main>
    </div>
  );
}
