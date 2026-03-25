import { useState, useEffect } from 'react'
import { gradesApi, learnersApi, subjectsApi, sectionsApi } from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../components/Toast'
import { statusBadge, gradeColor } from '../components/utils'

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4']
const QUARTER_LABELS = { Q1: '1st Quarter', Q2: '2nd Quarter', Q3: '3rd Quarter', Q4: '4th Quarter' }
const CURRENT_SY = '2025-2026'
const EMPTY_FORM = { learner: '', subject: '', section: '', quarter: 'Q1', school_year: CURRENT_SY, score: '' }

export default function Grades() {
  const toast = useToast()
  const [grades, setGrades]     = useState([])
  const [learners, setLearners] = useState([])
  const [subjects, setSubjects] = useState([])
  const [sections, setSections] = useState([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY_FORM)
  const [saving, setSaving]     = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [filterQuarter, setFilterQuarter] = useState('')
  const [filterLearner, setFilterLearner] = useState('')

  const fetchAll = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filterQuarter) params.quarter = filterQuarter
      if (filterLearner) params.learner = filterLearner
      const [g, l, s, sec] = await Promise.all([
        gradesApi.getAll(params), learnersApi.getAll(),
        subjectsApi.getAll(),     sectionsApi.getAll(),
      ])
      setGrades(Array.isArray(g.data) ? g.data : g.data.results || [])
      setLearners(Array.isArray(l.data) ? l.data : l.data.results || [])
      setSubjects(Array.isArray(s.data) ? s.data : s.data.results || [])
      setSections(Array.isArray(sec.data) ? sec.data : sec.data.results || [])
    } catch { toast.error('Load Failed', 'Could not fetch grade records.') }
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [filterQuarter, filterLearner])

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true) }
  const openEdit = (g) => {
    setEditing(g)
    setForm({ learner: g.learner, subject: g.subject, section: g.section, quarter: g.quarter, school_year: g.school_year, score: g.score })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      editing ? await gradesApi.update(editing.id, form) : await gradesApi.create(form)
      toast.success(`Grade ${editing ? 'Updated' : 'Recorded'} ✓`, `Score: ${form.score}`)
      setShowModal(false); fetchAll()
    } catch (err) {
      const msg = err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Please check all fields.'
      toast.error('Save Failed', msg)
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    try {
      await gradesApi.delete(deleteTarget.id)
      toast.success('Grade Deleted')
      setDeleteTarget(null); fetchAll()
    } catch { toast.error('Delete Failed'); setDeleteTarget(null) }
  }

  const sf = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div>
      <div className="page-title">
        <h2>Grades</h2>
        <p>Record and view learner grades by quarter and subject</p>
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <h3>Grade Records <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.85rem' }}>({grades.length})</span></h3>
          <div className="table-actions">
            <select value={filterQuarter} onChange={e => setFilterQuarter(e.target.value)}>
              <option value="">All Quarters</option>
              {QUARTERS.map(q => <option key={q} value={q}>{QUARTER_LABELS[q]}</option>)}
            </select>
            <select value={filterLearner} onChange={e => setFilterLearner(e.target.value)}>
              <option value="">All Learners</option>
              {learners.map(l => <option key={l.id} value={l.id}>{l.full_name}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openAdd}>＋ Add Grade</button>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /> Loading grades…</div>
        ) : grades.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📝</div><p>No grade records found.</p></div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-scroll desktop-table">
              <table>
                <thead>
                  <tr><th>Learner</th><th>Subject</th><th>Quarter</th><th>S.Y.</th><th>Score</th><th>Remarks</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {grades.map(g => (
                    <tr key={g.id}>
                      <td><strong>{g.learner_detail?.full_name || `Learner #${g.learner}`}</strong></td>
                      <td style={{ fontSize: '0.85rem' }}>{g.subject_detail?.name || `Subject #${g.subject}`}</td>
                      <td><span className="badge badge-blue">{QUARTER_LABELS[g.quarter] || g.quarter}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{g.school_year}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: gradeColor(parseFloat(g.score)), fontSize: '1.05rem' }}>
                          {g.score}
                        </span>
                      </td>
                      <td><span className={statusBadge(g.remarks)}>{g.remarks}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => openEdit(g)}>✏️</button>
                          <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(g)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mobile-cards">
              {grades.map(g => (
                <div className="mobile-card" key={g.id}>
                  <div className="mobile-card-header">
                    <div>
                      <div className="mobile-card-title">{g.learner_detail?.full_name || `Learner #${g.learner}`}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{g.subject_detail?.name || `Subject #${g.subject}`}</div>
                    </div>
                    <span style={{ fontWeight: 800, fontSize: '1.2rem', color: gradeColor(parseFloat(g.score)) }}>{g.score}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span>Quarter</span><span className="badge badge-blue">{QUARTER_LABELS[g.quarter]}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span>Remarks</span><span className={statusBadge(g.remarks)}>{g.remarks}</span>
                  </div>
                  <div className="mobile-card-actions">
                    <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => openEdit(g)}>✏️ Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(g)}>🗑</button>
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
          title={editing ? 'Edit Grade Record' : 'Add Grade Record'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : 'Save Grade'}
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
                <label>Subject *</label>
                <select required value={form.subject} onChange={e => sf('subject', e.target.value)}>
                  <option value="">Select subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Section *</label>
                <select required value={form.section} onChange={e => sf('section', e.target.value)}>
                  <option value="">Select section</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.grade_level} – {s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Quarter</label>
                <select value={form.quarter} onChange={e => sf('quarter', e.target.value)}>
                  {QUARTERS.map(q => <option key={q} value={q}>{QUARTER_LABELS[q]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>School Year</label>
                <input value={form.school_year} onChange={e => sf('school_year', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Score * (0–100)</label>
                <input type="number" min="0" max="100" step="0.01" required value={form.score} onChange={e => sf('score', e.target.value)} placeholder="e.g. 88.5" />
              </div>
            </div>
            <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              💡 Remarks auto-computed: <strong style={{ color: 'var(--accent-green)' }}>Passed</strong> (≥ 75) &nbsp;|&nbsp; <strong style={{ color: 'var(--accent-red)' }}>Failed</strong> (&lt; 75)
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Grade Record?"
          message="This grade entry will be permanently removed."
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
