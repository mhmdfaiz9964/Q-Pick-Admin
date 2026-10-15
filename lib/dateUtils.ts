/**
 * Date and Timestamp Utilities for Driver Management
 * Handles Firestore Timestamps, ISO Strings, Date objects, and epoch milliseconds uniformly.
 */

export const APPLICATION_TIMEZONE = 'Asia/Colombo';

/**
 * Extracts milliseconds since Unix epoch from any supported date format.
 * Returns null if createdAt is undefined, null, or invalid.
 */
export function getDriverCreatedAtMillis(createdAt: any): number | null {
  if (!createdAt) return null;

  // JavaScript Date instance
  if (createdAt instanceof Date) {
    const ms = createdAt.getTime();
    return isNaN(ms) ? null : ms;
  }

  // Firestore Timestamp with toMillis()
  if (typeof createdAt.toMillis === 'function') {
    return createdAt.toMillis();
  }

  // Firestore Timestamp with toDate()
  if (typeof createdAt.toDate === 'function') {
    const d = createdAt.toDate();
    return d instanceof Date && !isNaN(d.getTime()) ? d.getTime() : null;
  }

  // Firestore Timestamp raw seconds/nanoseconds object
  if (typeof createdAt.seconds === 'number') {
    return (
      createdAt.seconds * 1000 +
      (createdAt.nanoseconds ? Math.floor(createdAt.nanoseconds / 1e6) : 0)
    );
  }

  // ISO string or numeric timestamp
  if (typeof createdAt === 'string' || typeof createdAt === 'number') {
    const d = new Date(createdAt);
    const ms = d.getTime();
    if (!isNaN(ms)) return ms;
  }

  return null;
}

/**
 * Formats a driver's creation timestamp with both date and time using the configured timezone.
 * Returns null if no valid creation timestamp exists, allowing UI to render 'N/A'.
 */
export function formatDriverDateTime(
  createdAt: any,
  timeZone: string = APPLICATION_TIMEZONE
): {
  dateStr: string;
  timeStr: string;
  fullStr: string;
} | null {
  const ms = getDriverCreatedAtMillis(createdAt);
  if (ms === null) return null;

  const d = new Date(ms);
  try {
    const dateStr = d.toLocaleDateString('en-GB', {
      timeZone,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
    const timeStr = d.toLocaleTimeString('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return {
      dateStr,
      timeStr,
      fullStr: `${dateStr} ${timeStr}`,
    };
  } catch {
    // Fallback if environment doesn't support the specified timeZone string
    const dateStr = d.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
    const timeStr = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return {
      dateStr,
      timeStr,
      fullStr: `${dateStr} ${timeStr}`,
    };
  }
}

/**
 * Formats a Date object as 'YYYY-MM-DD' for date input fields.
 */
export function formatDateToInputString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns { startDate, endDate } for common date presets in 'YYYY-MM-DD' format.
 */
export function getDatePresetRange(preset: 'today' | 'last7' | 'last30' | 'all'): {
  startDate: string;
  endDate: string;
} {
  const now = new Date();
  const todayStr = formatDateToInputString(now);

  if (preset === 'today') {
    return { startDate: todayStr, endDate: todayStr };
  }

  if (preset === 'last7') {
    const past7 = new Date();
    past7.setDate(now.getDate() - 6);
    return { startDate: formatDateToInputString(past7), endDate: todayStr };
  }

  if (preset === 'last30') {
    const past30 = new Date();
    past30.setDate(now.getDate() - 29);
    return { startDate: formatDateToInputString(past30), endDate: todayStr };
  }

  return { startDate: '', endDate: '' };
}

/**
 * Checks whether a driver's creation timestamp falls within the inclusive date range [startDateStr, endDateStr].
 * Inclusive:
 * - startDate begins at 00:00:00.000 local time
 * - endDate ends at 23:59:59.999 local time
 */
export function isDriverInDateRange(
  createdAt: any,
  startDateStr?: string | null,
  endDateStr?: string | null
): boolean {
  if (!startDateStr && !endDateStr) return true;

  const ms = getDriverCreatedAtMillis(createdAt);
  if (ms === null) {
    // If a date filter is applied, drivers without creation dates do not match
    return false;
  }

  if (startDateStr) {
    const [sY, sM, sD] = startDateStr.split('-').map(Number);
    const startOfDay = new Date(sY, sM - 1, sD, 0, 0, 0, 0).getTime();
    if (ms < startOfDay) return false;
  }

  if (endDateStr) {
    const [eY, eM, eD] = endDateStr.split('-').map(Number);
    const endOfDay = new Date(eY, eM - 1, eD, 23, 59, 59, 999).getTime();
    if (ms > endOfDay) return false;
  }

  return true;
}
