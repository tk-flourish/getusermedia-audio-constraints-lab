import type { ConstraintConfig, GraphHandles } from "./types";
import { configToLabel } from "./types";
import { acquireStream, getTrackSettings } from "./pipeline/getUserMedia";
import { buildGraph, teardownGraph } from "./pipeline/graph";
import { createRecorder } from "./pipeline/recorder";
import { measureRecorderDbfs } from "./measure/dbfs";
import { pushMeasurement, exportJson, detectBrowserName } from "./measure/log";
import { WaveformRenderer } from "./ui/waveform";
import { MeterDisplay } from "./ui/meter";
import { renderResultTable } from "./ui/result";
import "./style.css";

const chkAgc    = document.getElementById("chk-agc") as HTMLInputElement;
const chkNs     = document.getElementById("chk-ns")  as HTMLInputElement;
const chkEc     = document.getElementById("chk-ec")  as HTMLInputElement;
const btnStart  = document.getElementById("btn-start")  as HTMLButtonElement;
const btnStop   = document.getElementById("btn-stop")   as HTMLButtonElement;
const btnExport = document.getElementById("btn-export") as HTMLButtonElement;
const canvas    = document.getElementById("waveform")   as HTMLCanvasElement;
const meterRoot = document.getElementById("meter-display") as HTMLElement;
const resultRoot = document.getElementById("result-table") as HTMLElement;

const waveform = new WaveformRenderer(canvas);
const meter    = new MeterDisplay(meterRoot);

let graph:          GraphHandles | null = null;
let recorder:       MediaRecorder | null = null;
let stream:         MediaStream | null = null;
let workletSumSq    = 0; // accumulated power (sum of RMS^2)
let workletBlockCount = 0;

function currentConfig(): ConstraintConfig {
  return { agc: chkAgc.checked, ns: chkNs.checked, ec: chkEc.checked };
}

btnStart.addEventListener("click", async () => {
  if (graph) return;
  meter.reset();
  workletSumSq     = 0;
  workletBlockCount = 0;

  try {
    const config = currentConfig();
    stream = await acquireStream(config);
    const actual = getTrackSettings(stream);
    meter.setSettings(actual.agc, actual.ns, actual.ec);

    graph = await buildGraph(
      stream,
      (db) => {
        const rms = Math.pow(10, db / 20);
        workletSumSq      += rms * rms;
        workletBlockCount += 1;
        meter.setWorklet(db); // real-time display uses the latest block value
      },
      (_chunk) => {},
    );

    recorder = createRecorder(stream, async ({ blob }) => {
      const sampleRate = graph ? graph.ctx.sampleRate : 44100;
      const actual     = stream ? getTrackSettings(stream) : { agc: false, ns: false, ec: false };

      waveform.stop();
      if (graph) { teardownGraph(graph); graph = null; }
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
      recorder = null;
      btnStart.disabled = false;
      btnStop.disabled  = true;

      try {
        const dbRec = await measureRecorderDbfs(blob);
        const overallRms = workletBlockCount > 0
          ? Math.sqrt(workletSumSq / workletBlockCount)
          : 1e-10;
        const dbWorklet = 20 * Math.log10(Math.max(overallRms, 1e-10));
        meter.setRecorder(dbRec);

        pushMeasurement({
          constraints:   config,
          label:         configToLabel(config),
          browser:       navigator.userAgent,
          browserName:   detectBrowserName(),
          dbfs_recorder: dbRec,
          dbfs_worklet:  dbWorklet,
          agcActual:     actual.agc,
          nsActual:      actual.ns,
          ecActual:      actual.ec,
          sampleRate,
          timestamp:     new Date().toISOString(),
        }, blob);
        renderResultTable(resultRoot);
      } catch (err) {
        console.error("decode failed:", err);
      }
    });

    recorder.start();
    waveform.start(graph.analyser);
    btnStart.disabled = true;
    btnStop.disabled  = false;
  } catch (err) {
    alert(`Error: ${err}`);
  }
});

btnStop.addEventListener("click", () => {
  if (!recorder) return;
  recorder.stop();
});

btnExport.addEventListener("click", () => {
  exportJson();
});
