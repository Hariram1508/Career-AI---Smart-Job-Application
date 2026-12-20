export const STATUS_META = [
  { id: 'wishlist', label: 'Wishlist', color: '#64748b' },
  { id: 'applied', label: 'Applied', color: '#2563eb' },
  { id: 'interview', label: 'Interview', color: '#6366f1' },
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

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #4f46e5)',
  'linear-gradient(135deg, #059669, #0d9488)',
  'linear-gradient(135deg, #7c3aed, #db2777)',
  'linear-gradient(135deg, #ea580c, #d97706)',
  'linear-gradient(135deg, #0284c7, #2563eb)',
];

export function companyGradient(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export function companyInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
