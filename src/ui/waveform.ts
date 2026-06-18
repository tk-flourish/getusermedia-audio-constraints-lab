export class WaveformRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private analyser: AnalyserNode | null = null;
  private rafId = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
  }

  start(analyser: AnalyserNode): void {
    this.analyser = analyser;
    this.draw();
  }

  stop(): void {
    cancelAnimationFrame(this.rafId);
    this.analyser = null;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private draw = (): void => {
    if (!this.analyser) return;
    this.rafId = requestAnimationFrame(this.draw);

    const buf = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(buf);

    const { width, height } = this.canvas;
    this.ctx.fillStyle = "#111";
    this.ctx.fillRect(0, 0, width, height);

    this.ctx.beginPath();
    this.ctx.strokeStyle = "#4af";
    this.ctx.lineWidth = 1.5;

    const sliceW = width / buf.length;
    let x = 0;
    for (let i = 0; i < buf.length; i++) {
      const y = (buf[i] / 128.0) * (height / 2);
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
      x += sliceW;
    }
    this.ctx.stroke();
  };
}
