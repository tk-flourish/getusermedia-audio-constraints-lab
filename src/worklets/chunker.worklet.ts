class ChunkerProcessor extends AudioWorkletProcessor {
  private buf: number[] = [];
  private readonly CHUNK = 4096;

  process(inputs: Float32Array[][]): boolean {
    const ch = inputs[0]?.[0];
    if (!ch) return true;
    this.buf.push(...ch);
    if (this.buf.length >= this.CHUNK) {
      const chunk = new Float32Array(this.buf.splice(0, this.CHUNK));
      this.port.postMessage({ type: "chunk", chunk }, [chunk.buffer]);
    }
    return true;
  }
}

registerProcessor("chunker", ChunkerProcessor);
