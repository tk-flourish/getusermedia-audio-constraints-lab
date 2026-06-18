class MeterProcessor extends AudioWorkletProcessor {
  process(inputs: Float32Array[][]): boolean {
    const ch = inputs[0]?.[0];
    if (!ch) return true;
    const rms = Math.sqrt(ch.reduce((s, v) => s + v * v, 0) / ch.length);
    const dbfs = 20 * Math.log10(Math.max(rms, 1e-10));
    this.port.postMessage({ type: "meter", dbfs });
    return true;
  }
}

registerProcessor("meter", MeterProcessor);
