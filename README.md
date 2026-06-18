# getusermedia-audio-constraints-lab

A small browser tool for measuring how `getUserMedia` audio constraints —
**autoGainControl (AGC)**, **noiseSuppression (NS)**, and **echoCancellation (EC)** —
affect the recorded volume of `MediaRecorder`, and how that behavior differs
between Firefox and Chrome.

It started from a concrete problem: with the same code, a recording came out at
roughly **-68 dBFS (near silence) on Firefox** while **Chrome stayed around -38 dBFS**.
This tool was built to find out which constraint is actually responsible.

## Findings

All 8 on/off combinations of AGC / NS / EC were measured on macOS
(Firefox 151, Chrome 148). Recorded level in dBFS:

| AGC | NS | EC | Firefox 151 | Chrome 148 |
|:---:|:---:|:---:|----:|----:|
| on  | on  | on  | -24.1 | -26.3 |
| off | on  | on  | -28.6 | -38.3 |
| on  | off | on  | -47.4 | -26.7 |
| on  | on  | off | -49.1 | -26.3 |
| on  | off | off | -64.9 | -27.7 |
| off | on  | off | -68.5 | -38.0 |
| off | off | on  | -64.8 | -39.2 |
| off | off | off | -65.4 | -38.7 |

- **Firefox** — volume is governed by **NS and EC**. Turning either one off drops
  the level by ~25 dB; turning two or more off collapses it to around -65 dBFS.
  AGC alone is minor (4–5 dB) when NS/EC are on, but grows to 17–19 dB when one is off.
- **Chrome** — volume is governed by **AGC only**. AGC on → about -26 dB, AGC off →
  about -38 dB (a flat ~12 dB difference). NS and EC have essentially no effect on level.
- The root cause is **browser-dependent**: the dramatic drop on Firefox comes from
  turning NS/EC off, which does not happen on Chrome.

> Note: these are single-pass measurements, so a few dB of variation is expected.
> Absolute values depend on the microphone and environment; the relative tiers are
> the point.

## Getting started

Requires Node (see `.node-version`).

```bash
npm install
npm run dev      # start the dev server (Vite)
npm run build    # type-check + production build
npm run preview  # preview the production build
```

Open the dev server URL, toggle the AGC / NS / EC checkboxes, press **Start**,
speak/play a sound, press **Stop**, and the recorded vs. real-time dBFS is shown.
Repeat across combinations and **Export** the results as JSON.

## How it works

- **MediaRecorder measurement** — on `stop`, the recorded `Blob` is decoded with
  `OfflineAudioContext.decodeAudioData` and the RMS of the whole waveform is
  converted to dBFS.
- **Real-time meter** — an `AudioWorklet` reports per-block RMS for a live readout.
- **Constraint toggles** — AGC / NS / EC can be switched independently to test all
  combinations, and the actually applied track settings are recorded alongside.

## Project structure

```
src/
  main.ts            entry point, wiring and recording loop
  pipeline/          getUserMedia, Web Audio graph, MediaRecorder
  measure/           dBFS calculation, measurement log + JSON export
  ui/                meter, waveform, result table
  worklets/          AudioWorklet processors (meter, chunker)
```

## License

MIT
