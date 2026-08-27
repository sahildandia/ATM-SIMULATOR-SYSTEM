import { Timestamp } from 'firebase/firestore';
import { format, formatDistanceToNow, isValid } from 'date-fns';

/**
 * Converts a Firestore Timestamp to a JavaScript Date safely.
 */
function toDate(timestamp: Timestamp | null | undefined): Date | null {
  if (!timestamp) return null;
  if (timestamp instanceof Timestamp) return timestamp.toDate();
  return null;
}

/**
 * Formats a Firestore Timestamp as: 27 Aug 2026
 */
export function formatDate(timestamp: Timestamp | null | undefined): string {
  const date = toDate(timestamp);
  if (!date || !isValid(date)) return '—';
  return format(date, 'd MMM yyyy');
}

/**
 * Formats a Firestore Timestamp as: 27 Aug 2026, 10:30 AM
 */
export function formatDateTime(timestamp: Timestamp | null | undefined): string {
  const date = toDate(timestamp);
  if (!date || !isValid(date)) return '—';
  return format(date, 'd MMM yyyy, hh:mm aa');
}

/**
 * Formats a Firestore Timestamp as: 10:30:45 AM
 */
export function formatTime(timestamp: Timestamp | null | undefined): string {
  const date = toDate(timestamp);
  if (!date || !isValid(date)) return '—';
  return format(date, 'hh:mm:ss aa');
}

/**
 * Returns a relative time string: "2 hours ago", "just now"
 */
export function formatRelative(timestamp: Timestamp | null | undefined): string {
  const date = toDate(timestamp);
  if (!date || !isValid(date)) return '—';
  return formatDistanceToNow(date, { addSuffix: true });
}

/**
 * Formats for transaction ID display: first 8 characters uppercase
 */
export function formatTxId(id: string): string {
  if (!id) return '—';
  return '#' + id.slice(0, 8).toUpperCase();
}
