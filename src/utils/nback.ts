import {
  ChannelStats,
  DEFAULT_SETTINGS,
  GameSettings,
  LETTERS_5,
  LETTERS_9,
  LetterSetSize,
  NLevel,
  SessionLength,
  TrialItem,
  VoiceType,
} from '../types/game';

const BEST_N_STORAGE_KEY = 'dualNBackBestN';
const SETTINGS_STORAGE_KEY = 'dualNBackSettings';

export function generateSequence(
  sessionLength: SessionLength,
  nLevel: NLevel,
  letterSetSize: LetterSetSize
): TrialItem[] {
  const pool = letterSetSize === 9 ? LETTERS_9 : LETTERS_5;
  const seq: TrialItem[] = [];

  for (let i = 0; i < sessionLength; i++) {
    let pos = Math.floor(Math.random() * 9);
    let letter = pool[Math.floor(Math.random() * pool.length)];

    if (i >= nLevel) {
      if (Math.random() < 0.28) pos = seq[i - nLevel].pos;
      if (Math.random() < 0.28) letter = seq[i - nLevel].letter;
    }

    seq.push({ pos, letter });
  }

  return seq;
}

export function calculateChannelAccuracy(stats: ChannelStats): number {
  const total = stats.hits + stats.misses + stats.fa;
  return total > 0 ? Math.round((stats.hits / total) * 100) : 100;
}

export function speakLetter(letter: string, voiceType: VoiceType): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(letter);
    utter.rate = 1.05;
    utter.pitch = voiceType === 'male' ? 0.78 : 1.18;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const candidates = englishVoices.length > 0 ? englishVoices : voices;
      const malePattern = /male|david|mark|daniel|alex|george|arthur|fred|james/i;
      const femalePattern = /female|samantha|victoria|karen|moira|tessa|fiona|kate|susan|zira/i;
      const pattern = voiceType === 'male' ? malePattern : femalePattern;
      const matched = candidates.find((v) => pattern.test(v.name));
      if (matched) {
        utter.voice = matched;
      }
    }

    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function cancelSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancellation errors
  }
}

export function loadBestClearedN(): NLevel {
  try {
    const saved = localStorage.getItem(BEST_N_STORAGE_KEY);
    if (!saved) return 1;
    const parsed = parseInt(saved, 10);
    if (parsed >= 1 && parsed <= 4) return parsed as NLevel;
  } catch {
    // Ignore storage read errors
  }
  return 1;
}

export function saveBestClearedN(level: NLevel): void {
  try {
    localStorage.setItem(BEST_N_STORAGE_KEY, String(level));
  } catch {
    // Ignore storage write errors
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      audioEnabled: typeof parsed.audioEnabled === 'boolean' ? parsed.audioEnabled : DEFAULT_SETTINGS.audioEnabled,
      visualHints: typeof parsed.visualHints === 'boolean' ? parsed.visualHints : DEFAULT_SETTINGS.visualHints,
      letterSetSize: parsed.letterSetSize === 9 ? 9 : 5,
      voiceType: parsed.voiceType === 'male' ? 'male' : 'female',
      sessionLength:
        parsed.sessionLength === 40 || parsed.sessionLength === 60 ? parsed.sessionLength : 20,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors
  }
}
