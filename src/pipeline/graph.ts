import type { GraphHandles } from "../types";
import { registerWorklets } from "./worklet";

export async function buildGraph(
  stream: MediaStream,
  onMeter: (dbfs: number) => void,
  onChunk: (chunk: Float32Array) => void,
): Promise<GraphHandles> {
  const ctx = new AudioContext();
  await registerWorklets(ctx);

  const source   = ctx.createMediaStreamSource(stream);
  const gain     = ctx.createGain();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;

  const meterNode   = new AudioWorkletNode(ctx, "meter");
  const chunkerNode = new AudioWorkletNode(ctx, "chunker");

  meterNode.port.onmessage = (e) => {
    if (e.data.type === "meter") onMeter(e.data.dbfs as number);
  };
  chunkerNode.port.onmessage = (e) => {
    if (e.data.type === "chunk") onChunk(e.data.chunk as Float32Array);
  };

  source.connect(gain);
  gain.connect(analyser);
  gain.connect(meterNode);
  gain.connect(chunkerNode);

  return { ctx, source, gain, analyser, meterNode, chunkerNode };
}

export function teardownGraph(handles: GraphHandles): void {
  handles.meterNode.disconnect();
  handles.chunkerNode.disconnect();
  handles.analyser.disconnect();
  handles.gain.disconnect();
  handles.source.disconnect();
  handles.ctx.close();
}
