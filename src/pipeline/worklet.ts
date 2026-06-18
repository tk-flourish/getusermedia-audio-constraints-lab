// AudioWorklet files cannot be bundled and served as TypeScript by Vite's ?url import,
// so we inline the compiled JS as Blob URLs to ensure correct execution in all browsers.

const METER_CODE = `
class MeterProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const ch = inputs[0]?.[0];
    if (!ch) return true;
    const rms = Math.sqrt(ch.reduce((s, v) => s + v * v, 0) / ch.length);
    const dbfs = 20 * Math.log10(Math.max(rms, 1e-10));
    this.port.postMessage({ type: "meter", dbfs });
    return true;
  }
}
registerProcessor("meter", MeterProcessor);
`;

const CHUNKER_CODE = `
class ChunkerProcessor extends AudioWorkletProcessor {
  #buf = [];
  #CHUNK = 4096;
  process(inputs) {
    const ch = inputs[0]?.[0];
    if (!ch) return true;
    this.#buf.push(...ch);
    if (this.#buf.length >= this.#CHUNK) {
      const chunk = new Float32Array(this.#buf.splice(0, this.#CHUNK));
      this.port.postMessage({ type: "chunk", chunk }, [chunk.buffer]);
    }
    return true;
  }
}
registerProcessor("chunker", ChunkerProcessor);
`;

function blobUrl(code: string): string {
  return URL.createObjectURL(new Blob([code], { type: "application/javascript" }));
}

export async function registerWorklets(ctx: AudioContext): Promise<void> {
  const meterUrl   = blobUrl(METER_CODE);
  const chunkerUrl = blobUrl(CHUNKER_CODE);
  try {
    await Promise.all([
      ctx.audioWorklet.addModule(meterUrl),
      ctx.audioWorklet.addModule(chunkerUrl),
    ]);
  } finally {
    URL.revokeObjectURL(meterUrl);
    URL.revokeObjectURL(chunkerUrl);
  }
}
