export class MeterDisplay {
  private recEl:     HTMLElement;
  private workletEl: HTMLElement;
  private settingsEl: HTMLElement;

  constructor(container: HTMLElement) {
    this.recEl      = container.querySelector(".meter-recorder")!;
    this.workletEl  = container.querySelector(".meter-worklet")!;
    this.settingsEl = container.querySelector(".meter-settings")!;
  }

  setRecorder(db: number): void {
    this.recEl.textContent = `Recorder: ${db.toFixed(1)} dB`;
  }

  setWorklet(db: number): void {
    this.workletEl.textContent = `Worklet:  ${db.toFixed(1)} dB`;
  }

  setSettings(agc: boolean, ns: boolean, ec: boolean): void {
    this.settingsEl.textContent = `AGC:${agc} NS:${ns} EC:${ec}`;
  }

  reset(): void {
    this.recEl.textContent      = "Recorder: -- dB";
    this.workletEl.textContent  = "Worklet:  -- dB";
    this.settingsEl.textContent = "AGC:-- NS:-- EC:--";
  }
}
