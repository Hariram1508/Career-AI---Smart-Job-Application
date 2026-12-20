export const STATUS_META = [
  { id: 'wishlist', label: 'Wishlist', color: '#64748b' },
  { id: 'applied', label: 'Applied', color: '#2563eb' },
  { id: 'interview', label: 'Interview', color: '#4f46e5' },
  { id: 'offer', label: 'Offer', color: '#059669' },
  { id: 'rejected', label: 'Rejected', color: '#dc2626' },
];

export const WORK_MODES = [
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'onsite', label: 'On-site' },
];

export const PRIORITIES = [
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' },
];

export function scoreTierClass(score) {
  if (typeof score !== 'number') return '';
  if (score >= 75) return 'score-high';
  if (score >= 55) return 'score-mid';
  return 'score-low';
}
