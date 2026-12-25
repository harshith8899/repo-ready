const dateFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatDate = (value) => dateFormat.format(new Date(value));

export function scoreLevel(score) {
  if (score >= 80) return { tone: 'good', text: 'Ready to share' };
  if (score >= 50) return { tone: 'fair', text: 'Nearly there' };
  return { tone: 'poor', text: 'Needs work' };
}
