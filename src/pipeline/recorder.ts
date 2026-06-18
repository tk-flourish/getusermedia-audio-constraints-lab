export interface RecorderResult {
  blob: Blob;
  durationMs: number;
}

export function createRecorder(
  stream: MediaStream,
  onStop: (result: RecorderResult) => void,
): MediaRecorder {
  const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
    ? "audio/webm;codecs=opus"
    : "";
  const rec = new MediaRecorder(stream, mimeType ? { mimeType } : {});
  const chunks: Blob[] = [];
  const startedAt = performance.now();

  rec.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  rec.onstop = () => {
    const blob = new Blob(chunks, { type: rec.mimeType });
    const durationMs = performance.now() - startedAt;
    onStop({ blob, durationMs });
  };

  return rec;
}
