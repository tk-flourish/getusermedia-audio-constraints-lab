import type { Measurement } from "../types";
import { getRecentMeasurements, getBlobUrl } from "../measure/log";

const audio = new Audio();
audio.preload = "none";

export function renderResultTable(container: HTMLElement): void {
  const rows = getRecentMeasurements(10);
  if (rows.length === 0) {
    container.innerHTML = "<p>No measurements yet</p>";
    return;
  }

  container.innerHTML = `<table>
    <thead><tr>
      <th></th>
      <th>Constraints</th><th>Browser</th>
      <th>Rec (dB)</th><th>Worklet (dB)</th>
      <th>AGC</th><th>NS</th><th>EC</th>
    </tr></thead>
    <tbody>${rows.map(rowHtml).join("")}</tbody>
  </table>`;

  container.querySelectorAll<HTMLButtonElement>(".btn-play").forEach((btn) => {
    btn.addEventListener("click", () => {
      const url = btn.dataset.url!;
      if (audio.src === url && !audio.paused) {
        audio.pause();
        btn.textContent = "▶";
      } else {
        container.querySelectorAll<HTMLButtonElement>(".btn-play").forEach(
          (b) => (b.textContent = "▶"),
        );
        audio.src = url;
        audio.play();
        btn.textContent = "■";
        audio.onended = () => (btn.textContent = "▶");
      }
    });
  });
}

function rowHtml(m: Measurement): string {
  const url = getBlobUrl(m.timestamp);
  const playBtn = url
    ? `<button class="btn-play" data-url="${url}">▶</button>`
    : `<button class="btn-play" disabled>—</button>`;
  return `<tr>
    <td>${playBtn}</td>
    <td>${m.label}</td>
    <td>${m.browserName}</td>
    <td>${m.dbfs_recorder.toFixed(1)}</td>
    <td>${m.dbfs_worklet.toFixed(1)}</td>
    <td>${m.agcActual}</td>
    <td>${m.nsActual}</td>
    <td>${m.ecActual}</td>
  </tr>`;
}
