import { useState, useEffect } from 'react'
import { attendanceApi, learnersApi, sectionsApi } from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../components/Toast'
import { statusBadge } from '../components/utils'

const STATUS_OPTS = ['Present', 'Absent', 'Late', 'Excused']
const STATUS_ICON = { Present: '✅', Absent: '❌', Late: '⏰', Excused: '📋' }
const TODAY = new Date().toISOString().split('T')[0]
const EMPTY_FORM = { learner: '', section: '', date: TODAY, status: 'Present', remarks: '' }

export default function Attendance() {
  const toast = useToast()
  const [records, setRecords]   = useState([])
  const [learners, setLearners] = useState([])
  const [sections, setSections] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filterDate, setFilterDate]     = useState(TODAY)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterSection, setFilterSection] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY_FORM)
  const [saving, setSaving]     = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [todayStats, setTodayStats] = useState({ present: 0, absent: 0, late: 0, total_learners: 0 })

  const fetchAll = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filterDate) params.date = filterDate
      if (filterStatus) params.status = filterStatus
      if (filterSection) params.section = filterSection
      const [r, l, s, ts] = await Promise.all([
        attendanceApi.getAll(params), learnersApi.getAll(),
        sectionsApi.getAll(),         attendanceApi.getTodaySummary(),
      ])
      setRecords(Array.isArray(r.data) ? r.data : r.data.results || [])
      setLearners(Array.isArray(l.data) ? l.data : l.data.results || [])
      setSections(Array.isArray(s.data) ? s.data : s.data.results || [])
      setTodayStats(ts.data)
    } catch { toast.error('Load Failed', 'Could not fetch attendance data.') }
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [filterDate, filterStatus, filterSection])

  const openAdd = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, date: filterDate || TODAY })
    setShowModal(true)
  }

  const openEdit = (r) => {
    setEditing(r)
    setForm({ learner: r.learner, section: r.section, date: r.date, status: r.status, remarks: r.remarks || '' })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      editing ? await attendanceApi.update(editing.id, form) : await attendanceApi.create(form)
      toast.success(`Attendance ${editing ? 'Updated' : 'Recorded'} ✓`, `Status: ${form.status}`)
      setShowModal(false); fetchAll()
    } catch (err) {
      const msg = err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Please check all fields.'
      toast.error('Save Failed', msg)
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    try {
      await attendanceApi.delete(deleteTarget.id)
      toast.success('Record Deleted')
      setDeleteTarget(null); fetchAll()
    } catch { toast.error('Delete Failed'); setDeleteTarget(null) }
  }

  const sf = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })

  return (
    <div>
      <div className="page-title">
        <h2>Attendance</h2>
        <p>Track and manage daily learner attendance</p>
      </div>

      {/* Today's stats */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          { icon: '🎓', label: 'Total Learners', value: todayStats.total_learners, color: 'blue' },
          { icon: '✅', label: 'Present Today',  value: todayStats.present,        color: 'green' },
          { icon: '❌', label: 'Absent Today',   value: todayStats.absent,         color: 'red' },
          { icon: '⏰', label: 'Late Today',     value: todayStats.late,           color: 'orange' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <h3>Records <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.85rem' }}>({records.length})</span></h3>
          <div className="table-actions">
            <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
            <select value={filterSection} onChange={e => setFilterSection(e.target.value)}>
              <option value="">All Sections</option>
              {sections.map(s => <option key={s.id} value={s.id}>{s.grade_level} – {s.name}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openAdd}>＋ Add Record</button>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /> Loading attendance…</div>
        ) : records.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📅</div><p>No attendance records for this filter.</p></div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-scroll desktop-table">
              <table>
                <thead>
                  <tr><th>Learner</th><th>Section</th><th>Date</th><th>Status</th><th>Remarks</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r.id}>
                      <td><strong>{r.learner_detail?.full_name || `Learner #${r.learner}`}</strong></td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {r.section ? (sections.find(s => s.id === r.section) ? `${sections.find(s => s.id === r.section).grade_level} – ${sections.find(s => s.id === r.section).name}` : `#${r.section}`) : '—'}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>{fmtDate(r.date)}</td>
                      <td>
                        <span className={statusBadge(r.status)}>
                          {STATUS_ICON[r.status]} {r.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{r.remarks || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => openEdit(r)}>✏️</button>
                          <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(r)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mobile-cards">
              {records.map(r => (
                <div className="mobile-card" key={r.id}>
                  <div className="mobile-card-header">
                    <span className="mobile-card-title">{r.learner_detail?.full_name || `Learner #${r.learner}`}</span>
                    <span className={statusBadge(r.status)}>{STATUS_ICON[r.status]} {r.status}</span>
                  </div>
                  <div className="mobile-card-row"><span>Date</span><span>{fmtDate(r.date)}</span></div>
                  {r.remarks && <div className="mobile-card-row"><span>Remarks</span><span>{r.remarks}</span></div>}
                  <div className="mobile-card-actions">
                    <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => openEdit(r)}>✏️ Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(r)}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <Modal
          title={editing ? 'Edit Attendance' : 'Add Attendance Record'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : 'Save Record'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Learner *</label>
                <select required value={form.learner} onChange={e => sf('learner', e.target.value)}>
                  <option value="">Select learner</option>
                  {learners.map(l => <option key={l.id} value={l.id}>{l.full_name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Section</label>
                <select value={form.section} onChange={e => sf('section', e.target.value)}>
                  <option value="">Select section</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.grade_level} – {s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input type="date" required value={form.date} onChange={e => sf('date', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={e => sf('status', e.target.value)}>
                  {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Remarks (optional)</label>
                <textarea rows={2} value={form.remarks} onChange={e => sf('remarks', e.target.value)} placeholder="e.g. With medical certificate" />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Attendance Record?"
          message="This attendance entry will be permanently removed."
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
