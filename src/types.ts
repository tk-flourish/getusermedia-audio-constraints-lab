export interface ConstraintConfig {
  agc: boolean;
  ns:  boolean;
  ec:  boolean;
}

export function configToLabel(c: ConstraintConfig): string {
  return `agc:${c.agc ? "T" : "F"} ns:${c.ns ? "T" : "F"} ec:${c.ec ? "T" : "F"}`;
}

export interface Measurement {
  constraints:   ConstraintConfig;
  label:         string;           // result of configToLabel
  browser:       string;
  browserName:   "Chrome" | "Firefox" | "Safari" | "Other";
  dbfs_recorder: number;
  dbfs_worklet:  number;
  agcActual:     boolean;
  nsActual:      boolean;
  ecActual:      boolean;
  sampleRate:    number;
  timestamp:     string;
}

export interface GraphHandles {
  ctx:         AudioContext;
  source:      MediaStreamAudioSourceNode;
  gain:        GainNode;
  analyser:    AnalyserNode;
  meterNode:   AudioWorkletNode;
  chunkerNode: AudioWorkletNode;
}
