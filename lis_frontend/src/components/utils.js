export function statusBadge(status) {
  const map = {
    Active: 'badge-green',
    Inactive: 'badge-gray',
    Graduated: 'badge-blue',
    Transferred: 'badge-orange',
    Enrolled: 'badge-green',
    Dropped: 'badge-red',
    Completed: 'badge-blue',
    Present: 'badge-green',
    Absent: 'badge-red',
    Late: 'badge-orange',
    Excused: 'badge-purple',
    Passed: 'badge-green',
    Failed: 'badge-red',
    Male: 'badge-blue',
    Female: 'badge-purple',
  }
  return `badge ${map[status] || 'badge-gray'}`
}

export function gradeColor(score) {
  if (score >= 90) return 'var(--accent-green)'
  if (score >= 75) return 'var(--accent-blue)'
  return 'var(--accent-red)'
}
