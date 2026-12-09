import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionBar } from './components/ActionBar';
import { Header } from './components/Header';
import { ProgressPanel } from './components/ProgressPanel';
import { SettingsDrawer } from './components/SettingsDrawer';
import { StimulusGrid } from './components/StimulusGrid';
import {
  BlockStats,
  CellFeedback,
  GamePhase,
  GameSettings,
  IntervalMs,
  LetterSetSize,
  NLevel,
  SessionLength,
  TrialItem,
  VoiceType,
} from './types/game';
import {
  calculateChannelAccuracy,
  cancelSpeech,
  generateSequence,
  loadBestClearedN,
  loadSettings,
  saveBestClearedN,
  saveSettings,
  speakLetter,
} from './utils/nback';

const createEmptyStats = (): BlockStats => ({
  pos: { hits: 0, misses: 0, fa: 0 },
  snd: { hits: 0, misses: 0, fa: 0 },
});

export default function App() {
  const [nLevel, setNLevel] = useState<NLevel>(2);
  const [intervalMs, setIntervalMs] = useState<IntervalMs>(2000);
  const [bestClearedN, setBestClearedN] = useState<NLevel>(() => loadBestClearedN());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [trialIndex, setTrialIndex] = useState(0);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<CellFeedback | null>(null);
  const [posPressed, setPosPressed] = useState(false);
  const [sndPressed, setSndPressed] = useState(false);
  const [finalStats, setFinalStats] = useState<BlockStats>(createEmptyStats);

  const [progressPanelOpen, setProgressPanelOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Refs for leak-free, closure-safe trial scheduling
  const runningRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const sequenceRef = useRef<TrialItem[]>([]);
  const statsRef = useRef<BlockStats>(createEmptyStats());
  const posPressedRef = useRef(false);
  const sndPressedRef = useRef(false);
  const nLevelRef = useRef<NLevel>(nLevel);
  const intervalMsRef = useRef<IntervalMs>(intervalMs);
  const settingsRef = useRef<GameSettings>(settings);
  const bestClearedNRef = useRef<NLevel>(bestClearedN);

  useEffect(() => {
    nLevelRef.current = nLevel;
  }, [nLevel]);

  useEffect(() => {
    intervalMsRef.current = intervalMs;
  }, [intervalMs]);

  useEffect(() => {
    settingsRef.current = settings;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    bestClearedNRef.current = bestClearedN;
  }, [bestClearedN]);

  const clearTimers = useCallback(() => {
    while (timersRef.current.length > 0) {
      const id = timersRef.current.pop();
      if (id !== undefined) window.clearTimeout(id);
    }
  }, []);

  const scheduleTimer = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  const finishBlock = useCallback(() => {
    runningRef.current = false;
    clearTimers();
    setActiveCell(null);
    setFeedback(null);
    posPressedRef.current = false;
    sndPressedRef.current = false;
    setPosPressed(false);
    setSndPressed(false);
    setPhase('complete');

    const snapshot: BlockStats = {
      pos: { ...statsRef.current.pos },
      snd: { ...statsRef.current.snd },
    };
    setFinalStats(snapshot);

    const posPct = calculateChannelAccuracy(snapshot.pos);
    const audioOn = settingsRef.current.audioEnabled;
    const sndPct = audioOn ? calculateChannelAccuracy(snapshot.snd) : 0;

    if (posPct >= 80 && (!audioOn || sndPct >= 80)) {
      if (nLevelRef.current > bestClearedNRef.current) {
        setBestClearedN(nLevelRef.current);
        saveBestClearedN(nLevelRef.current);
      }
    }

    setProgressPanelOpen(true);
  }, [clearTimers]);

  const evaluateTrial = useCallback(
    (idx: number) => {
      const seq = sequenceRef.current;
      if (idx < 0 || idx >= seq.length) return;

      const cur = seq[idx];
      const n = nLevelRef.current;
      const prev = idx >= n ? seq[idx - n] : null;
      const posMatch = prev ? cur.pos === prev.pos : false;
      const sndMatch = prev ? cur.letter === prev.letter : false;

      let cellFeedback: CellFeedback | null = null;

      if (posPressedRef.current) {
        if (posMatch) {
          statsRef.current.pos.hits += 1;
          cellFeedback = { index: cur.pos, kind: 'hit' };
        } else {
          statsRef.current.pos.fa += 1;
          cellFeedback = { index: cur.pos, kind: 'miss' };
        }
      } else if (posMatch) {
        statsRef.current.pos.misses += 1;
        cellFeedback = { index: cur.pos, kind: 'miss' };
      }

      if (cellFeedback) {
        setFeedback(cellFeedback);
        scheduleTimer(() => {
          if (runningRef.current) setFeedback(null);
        }, 220);
      }

      if (settingsRef.current.audioEnabled) {
        if (sndPressedRef.current) {
          if (sndMatch) statsRef.current.snd.hits += 1;
          else statsRef.current.snd.fa += 1;
        } else if (sndMatch) {
          statsRef.current.snd.misses += 1;
        }
      }
    },
    [scheduleTimer]
  );

  const runTrial = useCallback(
    (idx: number) => {
      if (!runningRef.current) return;
      const seq = sequenceRef.current;
      if (idx >= seq.length) {
        finishBlock();
        return;
      }

      setTrialIndex(idx + 1);
      posPressedRef.current = false;
      sndPressedRef.current = false;
      setPosPressed(false);
      setSndPressed(false);
      setFeedback(null);

      const item = seq[idx];
      setActiveCell(item.pos);
      if (settingsRef.current.audioEnabled) {
        speakLetter(item.letter, settingsRef.current.voiceType);
      }

      const activeDuration = Math.round(intervalMsRef.current * 0.45);
      scheduleTimer(() => {
        if (runningRef.current) setActiveCell(null);
      }, activeDuration);

      scheduleTimer(() => {
        if (!runningRef.current) return;
        evaluateTrial(idx);
        scheduleTimer(() => {
          runTrial(idx + 1);
        }, 240);
      }, intervalMsRef.current - 240);
    },
    [evaluateTrial, finishBlock, scheduleTimer]
  );

  const startBlock = useCallback(() => {
    clearTimers();
    cancelSpeech();
    setProgressPanelOpen(false);
    setSettingsOpen(false);

    const activeSettings = settingsRef.current;
    sequenceRef.current = generateSequence(
      activeSettings.sessionLength,
      nLevelRef.current,
      activeSettings.letterSetSize
    );
    statsRef.current = createEmptyStats();
    posPressedRef.current = false;
    sndPressedRef.current = false;
    runningRef.current = true;

    setPosPressed(false);
    setSndPressed(false);
    setFeedback(null);
    setActiveCell(null);
    setTrialIndex(0);
    setPhase('running');

    runTrial(0);
  }, [clearTimers, runTrial]);

  const stopBlock = useCallback(() => {
    runningRef.current = false;
    clearTimers();
    cancelSpeech();
    posPressedRef.current = false;
    sndPressedRef.current = false;

    setActiveCell(null);
    setFeedback(null);
    setPosPressed(false);
    setSndPressed(false);
    setTrialIndex(0);
    setPhase('stopped');
  }, [clearTimers]);

  const handlePositionPress = useCallback(() => {
    if (!runningRef.current || posPressedRef.current) return;
    posPressedRef.current = true;
    setPosPressed(true);
  }, []);

  const handleSoundPress = useCallback(() => {
    if (!runningRef.current || sndPressedRef.current || !settingsRef.current.audioEnabled) return;
    sndPressedRef.current = true;
    setSndPressed(true);
  }, []);

  const handleSelectLevel = useCallback((level: NLevel) => {
    if (runningRef.current) return;
    setNLevel(level);
    setPhase('idle');
    setTrialIndex(0);
  }, []);

  const handleSelectSpeed = useCallback((speed: IntervalMs) => {
    if (runningRef.current) return;
    setIntervalMs(speed);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'a' || e.key === 'A') {
        handlePositionPress();
      } else if (e.key === 'l' || e.key === 'L') {
        handleSoundPress();
      } else if (e.key === 'Escape') {
        if (settingsOpen) setSettingsOpen(false);
        else if (progressPanelOpen) setProgressPanelOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handlePositionPress, handleSoundPress, progressPanelOpen, settingsOpen]);

  useEffect(() => {
    return () => {
      runningRef.current = false;
      clearTimers();
      cancelSpeech();
    };
  }, [clearTimers]);

  const isRunning = phase === 'running';

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-6 md:px-8 md:py-6 max-w-5xl mx-auto relative overflow-x-hidden">
      <Header
        nLevel={nLevel}
        intervalMs={intervalMs}
        trialIndex={trialIndex}
        sessionLength={settings.sessionLength}
        running={isRunning}
        onSelectLevel={handleSelectLevel}
        onSelectSpeed={handleSelectSpeed}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <StimulusGrid
        activeCell={activeCell}
        feedback={feedback}
        visualHints={settings.visualHints}
        phase={phase}
        nLevel={nLevel}
      />

      <ActionBar
        running={isRunning}
        phase={phase}
        audioEnabled={settings.audioEnabled}
        posPressed={posPressed}
        sndPressed={sndPressed}
        onPositionPress={handlePositionPress}
        onSoundPress={handleSoundPress}
        onStartStop={isRunning ? stopBlock : startBlock}
      />

      <ProgressPanel
        open={progressPanelOpen}
        nLevel={nLevel}
        bestClearedN={bestClearedN}
        sessionLength={settings.sessionLength}
        intervalMs={intervalMs}
        audioEnabled={settings.audioEnabled}
        stats={finalStats}
        onClose={() => setProgressPanelOpen(false)}
        onNextBlock={startBlock}
      />

      <SettingsDrawer
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onToggleAudio={() =>
          setSettings((prev) => ({ ...prev, audioEnabled: !prev.audioEnabled }))
        }
        onToggleVisualHints={() =>
          setSettings((prev) => ({ ...prev, visualHints: !prev.visualHints }))
        }
        onChangeLetterSet={(letterSetSize: LetterSetSize) =>
          setSettings((prev) => ({ ...prev, letterSetSize }))
        }
        onChangeVoice={(voiceType: VoiceType) =>
          setSettings((prev) => ({ ...prev, voiceType }))
        }
        onChangeSessionLength={(sessionLength: SessionLength) =>
          setSettings((prev) => ({ ...prev, sessionLength }))
        }
      />
    </div>
  );
}
