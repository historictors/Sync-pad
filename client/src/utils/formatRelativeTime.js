/**
 * Formats a date into a short lowercase relative time string without external date libraries.
 */
export function formatRelativeTime(dateInput) {
  if (!dateInput) return 'just now';
  const time = new Date(dateInput).getTime();
  if (Number.isNaN(time)) return 'just now';

  const diffMs = Math.max(0, Date.now() - time);
  if (diffMs < 60 * 1000) return 'just now';

  const mins = Math.floor(diffMs / (60 * 1000));
  if (mins < 60) return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;

  const weeks = Math.floor(days / 7);
  return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
}
