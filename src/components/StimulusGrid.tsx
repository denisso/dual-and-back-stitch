import { CellFeedback, GamePhase, NLevel } from '../types/game';

interface StimulusGridProps {
  activeCell: number | null;
  feedback: CellFeedback | null;
  visualHints: boolean;
  phase: GamePhase;
  nLevel: NLevel;
}

const CELL_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

export function StimulusGrid({
  activeCell,
  feedback,
  visualHints,
  phase,
  nLevel,
}: StimulusGridProps) {
  const hintText = (() => {
    switch (phase) {
      case 'running':
        return `Matching ${nLevel} steps back. Stay focused on the grid.`;
      case 'stopped':
        return `Block stopped. Press Start to begin a ${nLevel}-back block.`;
      case 'complete':
        return 'Block complete. Review your channel scores below.';
      case 'idle':
      default:
        return `Press Start to begin a ${nLevel}-back block. Match Position (A) or Sound (L).`;
    }
  })();

  return (
    <main className="flex-1 flex flex-col items-center justify-center py-6 gap-4">
      <div
        role="grid"
        aria-label="3 by 3 stimulus grid"
        className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant shadow-sm w-full max-w-[380px] aspect-square"
      >
        {CELL_INDICES.map((index) => {
          const isFeedback = feedback?.index === index;
          const isLit = !isFeedback && activeCell === index;

          let cellClasses =
            'bg-surface-container-lowest border border-outline-variant shadow-sm';

          if (isFeedback) {
            cellClasses =
              feedback.kind === 'hit'
                ? 'bg-success text-on-success border-2 border-success shadow-md'
                : 'bg-error text-on-error border-2 border-error shadow-md';
          } else if (isLit) {
            const hintRing = visualHints
              ? 'ring-4 ring-primary-container/35 border-2 border-primary-container'
              : 'border border-primary';
            cellClasses = `bg-primary ${hintRing} shadow-md`;
          }

          return (
            <div
              key={index}
              role="gridcell"
              aria-selected={isLit}
              className={`rounded-md transition-colors duration-100 ease-out ${cellClasses}`}
            />
          );
        })}
      </div>

      <p className="font-body text-[13px] leading-[18px] text-on-surface-variant text-center min-h-[20px]">
        {hintText}
      </p>
    </main>
  );
}
