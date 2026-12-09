import { X } from 'lucide-react';
import {
  GameSettings,
  LetterSetSize,
  SESSION_LENGTH_OPTIONS,
  SessionLength,
  VoiceType,
} from '../types/game';

interface SettingsDrawerProps {
  open: boolean;
  settings: GameSettings;
  onClose: () => void;
  onToggleAudio: () => void;
  onToggleVisualHints: () => void;
  onChangeLetterSet: (size: LetterSetSize) => void;
  onChangeVoice: (voice: VoiceType) => void;
  onChangeSessionLength: (length: SessionLength) => void;
}

export function SettingsDrawer({
  open,
  settings,
  onClose,
  onToggleAudio,
  onToggleVisualHints,
  onChangeLetterSet,
  onChangeVoice,
  onChangeSessionLength,
}: SettingsDrawerProps) {
  if (!open) return null;

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-scrim/25 transition-opacity duration-220 ease-out"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className="fixed top-4 right-4 bottom-4 left-4 sm:left-auto z-50 sm:w-full max-w-sm bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-6 flex flex-col justify-between gap-6 overflow-y-auto"
      >
        <div className="flex flex-col gap-6">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface">
              Settings
            </h2>
            <button
              type="button"
              aria-label="Close settings"
              onClick={onClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-100 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X className="w-5 h-5" strokeWidth={2} />
            </button>
          </header>

          {/* Toggle: Audio cues */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-body text-[15px] leading-[22px] font-semibold text-on-surface">
                Audio cues
              </span>
              <span
                id="audio-desc"
                className="font-body text-[13px] leading-[18px] text-on-surface-variant"
              >
                Training in silence still scores the position channel.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Audio cues"
              aria-checked={settings.audioEnabled}
              aria-describedby="audio-desc"
              onClick={onToggleAudio}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-100 ease-out mt-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                settings.audioEnabled
                  ? 'bg-primary'
                  : 'bg-surface-container-highest border border-outline-variant'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-100 ease-out ${
                  settings.audioEnabled
                    ? 'translate-x-5 bg-on-primary'
                    : 'translate-x-0 bg-surface-container-lowest'
                }`}
              />
            </button>
          </div>

          {/* Toggle: Visual hints */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-body text-[15px] leading-[22px] font-semibold text-on-surface">
                Visual hints
              </span>
              <span
                id="hints-desc"
                className="font-body text-[13px] leading-[18px] text-on-surface-variant"
              >
                Emphasise the lit cell with a crisp border for beginners.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Visual hints"
              aria-checked={settings.visualHints}
              aria-describedby="hints-desc"
              onClick={onToggleVisualHints}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-100 ease-out mt-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                settings.visualHints
                  ? 'bg-primary'
                  : 'bg-surface-container-highest border border-outline-variant'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-100 ease-out ${
                  settings.visualHints
                    ? 'translate-x-5 bg-on-primary'
                    : 'translate-x-0 bg-surface-container-lowest'
                }`}
              />
            </button>
          </div>

          {/* Letter set (5 or 9 consonants) */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Letter set
            </span>
            <div className="grid grid-cols-2 gap-2">
              {([5, 9] as const).map((size) => {
                const active = settings.letterSetSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeLetterSet(size)}
                    className={`px-4 py-2 rounded-full font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {size} consonants
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice (Female / Male) */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Spoken voice
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['female', 'male'] as const).map((voice) => {
                const active = settings.voiceType === voice;
                return (
                  <button
                    key={voice}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeVoice(voice)}
                    className={`px-4 py-2 rounded-full font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {voice === 'female' ? 'Female' : 'Male'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Session length (20, 40, 60 trials) */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
              Session length
            </span>
            <div className="grid grid-cols-3 gap-2">
              {SESSION_LENGTH_OPTIONS.map((length: SessionLength) => {
                const active = settings.sessionLength === length;
                return (
                  <button
                    key={length}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeSessionLength(length)}
                    className={`px-4 py-2 rounded-full font-mono text-[12px] leading-[16px] font-medium tabular-nums transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {length}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
          Changes apply immediately to the next block.
        </p>
      </aside>
    </>
  );
}
