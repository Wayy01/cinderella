export type Busy = { startMin: number; endMin: number };

function peakOverlap(start: number, end: number, busy: Busy[]): number {
  // Concurrency inside [start, end) can only rise at `start` or where another booking begins.
  const points = [start, ...busy.map((b) => b.startMin).filter((s) => s > start && s < end)];
  return Math.max(...points.map((p) => busy.filter((b) => b.startMin <= p && p < b.endMin).length));
}

export function fits(start: number, duration: number, busy: Busy[], capacity: number): boolean {
  return peakOverlap(start, start + duration, busy) < capacity;
}
