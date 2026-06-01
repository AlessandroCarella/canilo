import type { Animal } from "../../shared/types";

/**
 * Applies a status transition to a dog, maintaining the statusHistory log.
 * If the new status reverses the immediately preceding change AND the change
 * happened within 12 hours, the last history entry is popped instead of a new
 * one being appended (undo-style behaviour).
 */
export function applyStatusChange(existing: Animal, newStatus: Animal["status"], now: string): Animal {
  const history = [...(existing.statusHistory ?? [])];
  const last = history[history.length - 1];
  const withinWindow =
    !!last &&
    new Date(now).getTime() - new Date(last.changedAt).getTime() < 12 * 3600 * 1000;

  // Only treat as reversal when we have an explicit previous entry to restore —
  // never fall back to a guessed "disponibile" when history has a single entry.
  const prevEntry = history[history.length - 2];
  const isConfirmedReversal = !!prevEntry && newStatus === prevEntry.status;

  if (isConfirmedReversal && withinWindow) {
    history.pop();
  } else {
    history.push({ status: newStatus, changedAt: now });
  }
  return { ...existing, status: newStatus, updatedAt: now, statusHistory: history };
}
