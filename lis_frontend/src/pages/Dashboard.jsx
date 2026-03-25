import { useState, useEffect } from 'react'
import { learnersApi, gradesApi, attendanceApi } from '../api'

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, active: 0, male: 0, female: 0, inactive: 0 })
  const [gradeSummary, setGradeSummary] = useState({ average_score: 0, passed: 0, failed: 0 })
  const [todayAttendance, setTodayAttendance] = useState({ present: 0, absent: 0, late: 0, total_learners: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [ls, gs, as] = await Promise.all([
          learnersApi.getStats(),
          gradesApi.getSummary(),
          attendanceApi.getTodaySummary(),
        ])
        setStats(ls.data)
        setGradeSummary(gs.data)
        setTodayAttendance(as.data)
      } catch (e) {
        // keep defaults if backend not reachable
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const attendanceRate = todayAttendance.total_learners
    ? Math.round((todayAttendance.present / todayAttendance.total_learners) * 100)
    : 0

  const statCards = [
    { icon: '🎓', label: 'Total Learners',    value: stats.total,         color: 'blue' },
    { icon: '✅', label: 'Active Learners',   value: stats.active,        color: 'green' },
    { icon: '👨‍🎓', label: 'Male Learners',   value: stats.male,          color: 'blue' },
    { icon: '👩‍🎓', label: 'Female Learners', value: stats.female,        color: 'purple' },
    { icon: '📊', label: 'Average Grade',     value: gradeSummary.average_score, color: 'teal' },
    { icon: '📅', label: "Today's Attendance", value: `${attendanceRate}%`, color: 'orange' },
  ]

  return (
    <div>
      <div className="page-title">
        <h2>Welcome back 👋</h2>
        <p>Here's a snapshot of the school's learner data today.</p>
      </div>

      <div className="stats-grid">
        {statCards.map((s) => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{loading ? '…' : s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Grades breakdown */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>📝 Grade Overview</h3>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {[
              { label: 'Passed', value: gradeSummary.passed, bg: 'rgba(104,211,145,0.08)', border: 'rgba(104,211,145,0.2)', color: 'var(--accent-green)' },
              { label: 'Failed', value: gradeSummary.failed, bg: 'rgba(252,129,129,0.08)', border: 'rgba(252,129,129,0.2)', color: 'var(--accent-red)' },
            ].map(item => (
              <div key={item.label} style={{ flex: 1, minWidth: 90, textAlign: 'center', padding: '16px 12px', borderRadius: 8, background: item.bg, border: `1px solid ${item.border}` }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: item.color }}>{loading ? '…' : item.value}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Attendance breakdown */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>📅 Today's Attendance</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[
              { label: 'Present', value: todayAttendance.present, color: 'var(--accent-green)' },
              { label: 'Absent',  value: todayAttendance.absent,  color: 'var(--accent-red)' },
              { label: 'Late',    value: todayAttendance.late,    color: 'var(--accent-orange)' },
            ].map(item => (
              <div key={item.label} style={{ flex: 1, minWidth: 72, textAlign: 'center', padding: '12px 8px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: item.color }}>{loading ? '…' : item.value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
