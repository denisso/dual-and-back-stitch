# Dual N-Back

A focused **Dual N-Back** working memory training game built with React, TypeScript, and Vite. Train your working memory by tracking two simultaneous streams — a visual position on a 3×3 grid and a spoken letter — and indicating when either matches the stimulus from *N* steps back.

## Features

- **Configurable N-level** — 1-back through 4-back difficulty.
- **Adjustable stimulus pacing** — 2.5 s, 2.0 s, or 1.5 s per trial.
- **Spoken audio cues** — letters are read aloud via the Web Speech API, with a choice of female or male voice.
- **Visual hints** — optional on-screen cues for the position channel.
- **Two letter sets** — a compact 5-letter set (A, B, C, G, K) or an expanded 9-letter set.
- **Flexible session length** — 20, 40, or 60 trials per block.
- **Block performance summaries** — accuracy is tracked separately for the position and sound channels; a block is "cleared" when both channels reach ≥ 80 % accuracy.
- **Persistent best level** — your highest cleared N-level is saved in `localStorage`.
- **Keyboard controls** — press **A** for position, **L** for sound, **Escape** to close settings or progress panels.
- **Responsive layout** — works on desktop and mobile browsers.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure environment
cp .env.example .env
# Edit .env to set your GEMINI_API_KEY if you use Gemini-backed features.

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start training.

## Scripts

| Script        | Description                              |
|---------------|------------------------------------------|
| `npm run dev` | Start the Vite dev server on port 3000   |
| `npm run build` | Build the app for production            |
| `npm run preview` | Preview the production build locally   |
| `npm run clean` | Remove `dist/` and `server.js`          |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |

## Project Structure

```
dual-and-back-stitch/
├── index.html            # Entry point; sets fonts, meta tags, and root div
├── metadata.json          # App metadata (name, description, capabilities)
├── package.json
├── tsconfig.json
├── vite.config.ts         # Vite + Tailwind + React plugins; asset copy hook
├── .env.example           # Template for environment variables
├── .gitignore
├── design/                # Design reference (HTML mockup + prompt)
├── src/
│   ├── main.tsx           # React mount point
│   ├── App.tsx            # Core game logic, state machine, trial scheduler
│   ├── index.css          # Global styles / Tailwind base
│   ├── types/
│   │   └── game.ts        # All TypeScript types and constants
│   ├── utils/
│   │   └── nback.ts       # Sequence generation, accuracy, speech, storage
│   └── components/
│       ├── Header.tsx         # Level/speed selectors, trial counter, settings gear
│       ├── StimulusGrid.tsx   # 3×3 grid that lights up the active cell
│       ├── ActionBar.tsx      # Position / Sound / Start-Stop buttons
│       ├── ProgressPanel.tsx  # Post-block accuracy summary
│       └── SettingsDrawer.tsx # Audio, hints, letter set, voice, session length
```

## How the Game Works

1. **Choose your settings** — pick an N-level, stimulus speed, and open the settings drawer to toggle audio, visual hints, letter set size, voice type, and session length.
2. **Press Start** — a sequence of trials begins. On each trial:
   - One cell in the 3×3 grid lights up (the **position** stimulus).
   - If audio is enabled, a letter is spoken aloud (the **sound** stimulus).
3. **Respond** — press **A** (or the Position button) if the current position matches the one from *N* trials ago. Press **L** (or the Sound button) if the spoken letter matches the one from *N* trials ago.
4. **Get feedback** — correct responses flash green (hit); missed matches and false alarms flash red (miss).
5. **Finish the block** — after the configured number of trials, a progress panel shows your accuracy for each channel. If you score ≥ 80 % on both, your best cleared N-level is updated.

### Sequence Generation

`generateSequence()` in `src/utils/nback.ts` creates a pseudo-random sequence. For each trial beyond the first *N*, there is a 28 % chance that the position (and independently, the letter) is copied from *N* steps back — creating a genuine match. The rest of the time both are random, ensuring roughly 28 % match rate per channel.

### Accuracy Calculation

Accuracy per channel is:

```
hits / (hits + misses + false alarms) × 100
```

A "hit" is a correct match response. A "miss" is failing to respond to a real match. A "false alarm" is responding when there was no match.

## Configuration

All settings are persisted in `localStorage` under the key `dualNBackSettings`:

| Setting            | Type                | Default  |
|--------------------|---------------------|----------|
| `audioEnabled`     | `boolean`           | `true`   |
| `visualHints`      | `boolean`           | `false`  |
| `letterSetSize`    | `5` or `9`          | `5`      |
| `voiceType`        | `"female"` or `"male"` | `"female"` |
| `sessionLength`    | `20`, `40`, or `60` | `20`     |

The best cleared N-level is stored separately under `dualNBackBestN`.

### Environment Variables

| Variable         | Description                                    |
|------------------|------------------------------------------------|
| `GEMINI_API_KEY` | Required for Gemini AI API calls (if used).    |
| `APP_URL`        | The hosted URL of this applet.                 |

> **Note:** AI Studio automatically injects both at runtime. Local development can copy `.env.example` to `.env` and fill in values.

## Keyboard Shortcuts

| Key         | Action                        |
|-------------|-------------------------------|
| **A**       | Mark position match           |
| **L**       | Mark sound match              |
| **Escape**  | Close settings or progress panel |

## Tech Stack

- **[React](https://react.dev) 19** — UI framework
- **[TypeScript](https://www.typescriptlang.org) 7** — type safety
- **[Vite](https://vitejs.dev) 8** — build tool and dev server
- **[Tailwind CSS](https://tailwindcss.com) 4** — utility-first styling
- **[lucide-react](https://lucide.dev)** — icon library
- **[Express](https://expressjs.com)** — optional server-side support
- **Web Speech API** — spoken letter cues (client-side, no external service needed)

## Design Notes

- The visual design uses a Material 3–inspired color system (`surface`, `primary`, `secondary`, `error` roles) defined in the Tailwind config.
- Fonts: **IBM Plex Mono** (stats / counters), **Inter** (body), **Plus Jakarta Sans** (headings) — loaded from Google Fonts.
- The `vite.config.ts` includes a `copy-unbundled-src-assets` plugin that copies `src/assets/` into `dist/` so root-relative image URLs resolve in production builds.

## License

Private — see `package.json`.
