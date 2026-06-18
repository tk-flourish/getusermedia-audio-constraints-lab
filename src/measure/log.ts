import type { Measurement } from "../types";

const measurements: Measurement[] = [];
const blobUrls = new Map<string, string>(); // timestamp -> object URL

export function pushMeasurement(m: Measurement, blob?: Blob): void {
  measurements.push(m);
  if (blob) {
    blobUrls.set(m.timestamp, URL.createObjectURL(blob));
  }
}

export function getBlobUrl(timestamp: string): string | undefined {
  return blobUrls.get(timestamp);
}

export function getRecentMeasurements(n = 10): Measurement[] {
  return measurements.slice(-n);
}

export function exportJson(): void {
  const browserName = detectBrowserName();
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const payload = {
    exportedAt: new Date().toISOString(),
    userAgent: navigator.userAgent,
    measurements,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `result-${browserName}-${ts}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function detectBrowserName(): "Chrome" | "Firefox" | "Safari" | "Other" {
  const ua = navigator.userAgent;
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Edg/")) return "Other";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Safari")) return "Safari";
  return "Other";
}
