import type { ConstraintConfig } from "../types";

export async function acquireStream(config: ConstraintConfig): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: {
      autoGainControl: config.agc,
      noiseSuppression: config.ns,
      echoCancellation: config.ec,
    },
    video: false,
  });
}

export function getTrackSettings(stream: MediaStream): { agc: boolean; ns: boolean; ec: boolean } {
  const s = stream.getAudioTracks()[0]?.getSettings() ?? {};
  return {
    agc: s.autoGainControl === true,
    ns:  s.noiseSuppression === true,
    ec:  s.echoCancellation === true,
  };
}
