export function toDB(samples: Float32Array): number {
  const rms = Math.sqrt(
    samples.reduce((sum, v) => sum + v * v, 0) / samples.length,
  );
  return 20 * Math.log10(Math.max(rms, 1e-10));
}

export async function measureRecorderDbfs(blob: Blob): Promise<number> {
  const buf = await blob.arrayBuffer();
  const ctx = new OfflineAudioContext(1, 1, 44100);
  const decoded = await ctx.decodeAudioData(buf);
  const samples = decoded.getChannelData(0);
  return toDB(samples);
}

export function analyserToDbfs(analyser: AnalyserNode): number {
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  const avg = data.reduce((s, v) => s + v, 0) / data.length;
  // Uint8 range 0-255 maps to -100..0 dBFS in Web Audio spec
  return avg / 255 * 100 - 100;
}
