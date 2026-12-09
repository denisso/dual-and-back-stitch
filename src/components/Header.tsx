import { LayoutGrid, Settings } from 'lucide-react';
import { IntervalMs, NLevel, N_LEVELS, SPEED_OPTIONS } from '../types/game';

interface HeaderProps {
  nLevel: NLevel;
  intervalMs: IntervalMs;
  trialIndex: number;
  sessionLength: number;
  running: boolean;
  onSelectLevel: (level: NLevel) => void;
  onSelectSpeed: (speed: IntervalMs) => void;
  onOpenSettings: () => void;
}

export function Header({
  nLevel,
  intervalMs,
  trialIndex,
  sessionLength,
  running,
  onSelectLevel,
  onSelectSpeed,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm"
            aria-hidden="true"
          >
            <LayoutGrid className="w-4 h-4" strokeWidth={2} />
          </div>
          <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface whitespace-nowrap shrink-0">
            Dual N-Back
          </h1>
        </div>

        {/* Compact Level Selector */}
        <div
          className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant"
          role="group"
          aria-label="N-back level"
        >
          {N_LEVELS.map((level) => {
            const active = nLevel === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                disabled={running}
                onClick={() => onSelectLevel(level)}
                className={`inline-flex items-center justify-center px-3 py-1 rounded-full font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                } ${running && !active ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {level}-back
              </button>
            );
          })}
        </div>

        {/* Compact Speed / Interval Selector */}
        <div
          className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant"
          role="group"
          aria-label="Stimulus interval"
        >
          {SPEED_OPTIONS.map((speed) => {
            const active = intervalMs === speed;
            return (
              <button
                key={speed}
                type="button"
                aria-pressed={active}
                disabled={running}
                onClick={() => onSelectSpeed(speed)}
                className={`inline-flex items-center justify-center px-3 py-1 rounded-full font-mono text-[12px] leading-[16px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-colors duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
                  active
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                } ${running && !active ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {(speed / 1000).toFixed(1)} s
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Quiet trial counter + Settings Gear Icon */}
      <div className="flex items-center justify-end gap-2 shrink-0">
        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant whitespace-nowrap shrink-0">
          <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
            Trial
          </span>
          <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface tabular-nums">
            {trialIndex} / {sessionLength}
          </span>
        </div>

        <button
          type="button"
          aria-label="Open settings"
          onClick={onOpenSettings}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-lowest text-on-surface-variant border border-outline-variant shadow-sm hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-100 ease-out cursor-pointer shrink-0"
        >
          <Settings className="w-5 h-5" strokeWidth={1.85} />
        </button>
      </div>
    </header>
  );
}
