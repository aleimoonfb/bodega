export function minutesToHoursLabel(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours}h ${mins}m`;
}

export function calcMinutesDiff(startMs: number, endMs: number): number {
  return Math.floor((endMs - startMs) / 60000);
}
