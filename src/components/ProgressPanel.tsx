import { ArrowRight, X } from 'lucide-react';
import { BlockStats, IntervalMs, NLevel, N_LEVELS } from '../types/game';
import { calculateChannelAccuracy } from '../utils/nback';

interface ProgressPanelProps {
  open: boolean;
  nLevel: NLevel;
  bestClearedN: NLevel;
  sessionLength: number;
  intervalMs: IntervalMs;
  audioEnabled: boolean;
  stats: BlockStats;
  onClose: () => void;
  onNextBlock: () => void;
}

export function ProgressPanel({
  open,
  nLevel,
  bestClearedN,
  sessionLength,
  intervalMs,
  audioEnabled,
  stats,
  onClose,
  onNextBlock,
}: ProgressPanelProps) {
  if (!open) return null;

  const posPct = calculateChannelAccuracy(stats.pos);
  const sndPct = audioEnabled ? calculateChannelAccuracy(stats.snd) : 0;

  const totalHits = stats.pos.hits + stats.snd.hits;
  const totalMisses = stats.pos.misses + stats.snd.misses;
  const totalFa = stats.pos.fa + stats.snd.fa;

  return (
    <aside
      aria-label="Block progress summary"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-30 sm:w-full max-w-md transition-transform duration-220 ease-out"
    >
      <article className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-xl flex flex-col gap-4">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface">
              Block complete
            </h2>
            <p className="font-body text-[13px] leading-[18px] text-on-surface-variant tabular-nums">
              {nLevel}-back · {sessionLength} trials · {(intervalMs / 1000).toFixed(1)} s
            </p>
          </div>
          <button
            type="button"
            aria-label="Close summary"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-colors duration-100 ease-out cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </header>

        {/* Channel Percentages (Position vs Sound) */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface-container-low rounded-[12px] p-4 flex flex-col gap-1">
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Position
            </span>
            <span className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-bold text-primary tabular-nums">
              {posPct}%
            </span>
            <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
              {stats.pos.hits}H · {stats.pos.misses}M · {stats.pos.fa}FA
            </span>
          </div>
          <div className="bg-surface-container-low rounded-[12px] p-4 flex flex-col gap-1">
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Sound
            </span>
            <span className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-bold text-secondary tabular-nums">
              {audioEnabled ? `${sndPct}%` : 'Muted'}
            </span>
            <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
              {audioEnabled
                ? `${stats.snd.hits}H · ${stats.snd.misses}M · ${stats.snd.fa}FA`
                : 'Silent mode'}
            </span>
          </div>
        </div>

        {/* Totals Row (Hits, Misses, False Alarms) */}
        <div className="grid grid-cols-3 gap-2 text-center bg-surface-container-low rounded-[12px] p-2">
          <div className="flex flex-col">
            <span className="font-mono text-[15px] leading-[20px] font-medium text-success tabular-nums">
              {totalHits}
            </span>
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Hits
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-[15px] leading-[20px] font-medium text-error tabular-nums">
              {totalMisses}
            </span>
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Misses
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-[15px] leading-[20px] font-medium text-error tabular-nums">
              {totalFa}
            </span>
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              False alarms
            </span>
          </div>
        </div>

        {/* Small Level Meter: Current N and Best N cleared at 80%+ on both channels */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Level meter (80%+ both channels)
            </span>
            <span className="font-mono text-[12px] leading-[16px] font-medium text-primary tabular-nums whitespace-nowrap shrink-0">
              Best: {bestClearedN}-back
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1" aria-label="N-back level meter">
            {N_LEVELS.map((lvl) => {
              let barColor = 'bg-surface-container-high';
              if (lvl === nLevel) barColor = 'bg-secondary';
              else if (lvl <= bestClearedN) barColor = 'bg-primary';
              return <div key={lvl} className={`h-2.5 rounded-full ${barColor}`} />;
            })}
          </div>
          <div className="grid grid-cols-4 gap-1 text-center">
            {N_LEVELS.map((lvl) => (
              <span
                key={lvl}
                className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums"
              >
                {lvl}
              </span>
            ))}
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onNextBlock}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-[15px] leading-[20px] tracking-[0.1px] font-semibold shadow-sm hover:bg-primary-container transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Next block</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </footer>
      </article>
    </aside>
  );
}
