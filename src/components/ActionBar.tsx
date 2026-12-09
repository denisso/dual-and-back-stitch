import { ArrowRight, AudioLines, Grip, Play, Square } from 'lucide-react';
import { GamePhase } from '../types/game';

interface ActionBarProps {
  running: boolean;
  phase: GamePhase;
  audioEnabled: boolean;
  posPressed: boolean;
  sndPressed: boolean;
  onPositionPress: () => void;
  onSoundPress: () => void;
  onStartStop: () => void;
}

export function ActionBar({
  running,
  phase,
  audioEnabled,
  posPressed,
  sndPressed,
  onPositionPress,
  onSoundPress,
  onStartStop,
}: ActionBarProps) {
  const isComplete = !running && phase === 'complete';

  return (
    <footer className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 pb-2">
      <div className="flex items-center gap-4 w-full sm:w-auto justify-center">
        {/* Position Response Toggle */}
        <button
          type="button"
          aria-pressed={posPressed}
          onClick={onPositionPress}
          className={`flex-1 sm:flex-initial min-w-[152px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border font-label text-[15px] leading-[20px] tracking-[0.1px] font-semibold shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] transition-all duration-100 ease-out cursor-pointer ${
            posPressed
              ? 'bg-primary-container text-on-primary border-primary'
              : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-low'
          }`}
        >
          <Grip
            className={`w-4 h-4 shrink-0 ${posPressed ? 'text-on-primary' : 'text-primary'}`}
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Position</span>
          <span
            className={`font-mono text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded-full ${
              posPressed
                ? 'bg-on-primary/20 text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant'
            }`}
          >
            A
          </span>
        </button>

        {/* Sound Response Toggle */}
        <button
          type="button"
          aria-pressed={sndPressed}
          disabled={!audioEnabled}
          onClick={onSoundPress}
          className={`flex-1 sm:flex-initial min-w-[152px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border font-label text-[15px] leading-[20px] tracking-[0.1px] font-semibold shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-[0.98] transition-all duration-100 ease-out ${
            !audioEnabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          } ${
            sndPressed
              ? 'bg-secondary text-on-secondary border-secondary'
              : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-low'
          }`}
        >
          <AudioLines
            className={`w-4 h-4 shrink-0 ${sndPressed ? 'text-on-secondary' : 'text-secondary'}`}
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Sound</span>
          <span
            className={`font-mono text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded-full ${
              sndPressed
                ? 'bg-on-secondary/20 text-on-secondary'
                : 'bg-surface-container-low text-on-surface-variant'
            }`}
          >
            L
          </span>
        </button>
      </div>

      {/* Start / Stop / Next Primary Action */}
      <button
        type="button"
        onClick={onStartStop}
        className={`w-full sm:w-auto min-w-[144px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-label text-[15px] leading-[20px] tracking-[0.1px] font-semibold shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] transition-all duration-100 ease-out cursor-pointer ${
          running
            ? 'bg-error text-on-error hover:bg-tertiary'
            : 'bg-primary text-on-primary hover:bg-primary-container'
        }`}
      >
        {running ? (
          <>
            <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
            <span>Stop</span>
          </>
        ) : isComplete ? (
          <>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>Next</span>
          </>
        ) : (
          <>
            <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
            <span>Start</span>
          </>
        )}
      </button>
    </footer>
  );
}
