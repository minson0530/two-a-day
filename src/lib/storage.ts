// localStorage can throw (private mode, blocked storage); never let that break the app.
const CURRENT_CIRCLE_KEY = 'two-a-day:current-circle';

export function readCurrentCircle(): string | null {
  try {
    return localStorage.getItem(CURRENT_CIRCLE_KEY);
  } catch {
    return null;
  }
}

export function writeCurrentCircle(id: string): void {
  try {
    localStorage.setItem(CURRENT_CIRCLE_KEY, id);
  } catch {
    /* ignore */
  }
}

/** Pick the circle to show: the remembered one if still a member, else the oldest. */
export function pickCurrentCircle<T extends { id: string; createdAt: number }>(
  circles: T[],
  remembered: string | null,
): T | null {
  if (circles.length === 0) return null;
  return circles.find((c) => c.id === remembered) ?? [...circles].sort((a, b) => a.createdAt - b.createdAt)[0]!;
}
