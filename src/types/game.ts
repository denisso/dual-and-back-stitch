export type NLevel = 1 | 2 | 3 | 4;
export type IntervalMs = 2500 | 2000 | 1500;
export type SessionLength = 20 | 40 | 60;
export type LetterSetSize = 5 | 9;
export type VoiceType = 'female' | 'male';

export type GamePhase = 'idle' | 'running' | 'stopped' | 'complete';

export interface TrialItem {
  pos: number;
  letter: string;
}

export interface ChannelStats {
  hits: number;
  misses: number;
  fa: number;
}

export interface BlockStats {
  pos: ChannelStats;
  snd: ChannelStats;
}

export interface CellFeedback {
  index: number;
  kind: 'hit' | 'miss';
}

export interface GameSettings {
  audioEnabled: boolean;
  visualHints: boolean;
  letterSetSize: LetterSetSize;
  voiceType: VoiceType;
  sessionLength: SessionLength;
}

export const N_LEVELS: readonly NLevel[] = [1, 2, 3, 4];
export const SPEED_OPTIONS: readonly IntervalMs[] = [2500, 2000, 1500];
export const SESSION_LENGTH_OPTIONS: readonly SessionLength[] = [20, 40, 60];

export const LETTERS_5: readonly string[] = ['A', 'B', 'C', 'G', 'K'];
export const LETTERS_9: readonly string[] = ['A', 'B', 'C', 'G', 'K', 'L', 'M', 'R', 'T'];

export const DEFAULT_SETTINGS: GameSettings = {
  audioEnabled: true,
  visualHints: false,
  letterSetSize: 5,
  voiceType: 'female',
  sessionLength: 20,
};
