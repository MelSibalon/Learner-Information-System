import { useState, useEffect } from 'react'
import { subjectsApi, sectionsApi, enrollmentsApi } from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../components/Toast'
import { statusBadge } from '../components/utils'

const GRADE_LEVELS = ['Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6',
                      'Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12']
const CURRENT_SY = '2025-2026'

export default function Academics() {
  const toast = useToast()
  const [tab, setTab] = useState('subjects')
  const [subjects, setSubjects] = useState([])
  const [sections, setSections] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [s, sec, en] = await Promise.all([
        subjectsApi.getAll(), sectionsApi.getAll(), enrollmentsApi.getAll(),
      ])
      setSubjects(Array.isArray(s.data) ? s.data : s.data.results || [])
      setSections(Array.isArray(sec.data) ? sec.data : sec.data.results || [])
      setEnrollments(Array.isArray(en.data) ? en.data : en.data.results || [])
    } catch { toast.error('Load Failed', 'Could not fetch academic records.') }
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const tabLabel = { subjects: 'Subject', sections: 'Section', enrollments: 'Enrollment' }

  const openAdd = () => {
    setEditing(null)
    if (tab === 'subjects') setForm({ code: '', name: '', grade_level: 'Grade 7', units: 1.0, description: '' })
    if (tab === 'sections') setForm({ name: '', grade_level: 'Grade 7', adviser: '', room: '', school_year: CURRENT_SY })
    if (tab === 'enrollments') setForm({ learner: '', section: '', school_year: CURRENT_SY, status: 'Enrolled' })
    setShowModal(true)
  }

  const openEdit = (item) => { setEditing(item); setForm({ ...item }); setShowModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      if (tab === 'subjects') editing ? await subjectsApi.update(editing.id, form) : await subjectsApi.create(form)
      if (tab === 'sections') editing ? await sectionsApi.update(editing.id, form) : await sectionsApi.create(form)
      if (tab === 'enrollments') editing ? await enrollmentsApi.update(editing.id, form) : await enrollmentsApi.create(form)
      toast.success(`${tabLabel[tab]} ${editing ? 'Updated' : 'Added'} ✓`)
      setShowModal(false); fetchAll()
    } catch (err) {
      const msg = err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Please check all fields.'
      toast.error('Save Failed', msg)
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    try {
      if (tab === 'subjects') await subjectsApi.delete(deleteTarget.id)
      if (tab === 'sections') await sectionsApi.delete(deleteTarget.id)
      if (tab === 'enrollments') await enrollmentsApi.delete(deleteTarget.id)
      toast.success('Deleted', `${tabLabel[tab]} record removed.`)
      setDeleteTarget(null); fetchAll()
    } catch { toast.error('Delete Failed', 'Could not delete this record.'); setDeleteTarget(null) }
  }

  const sf = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const currentData = { subjects, sections, enrollments }[tab] || []

  return (
    <div>
      <div className="page-title">
        <h2>Academics</h2>
        <p>Manage subjects, sections, and learner enrollment</p>
      </div>

      <div className="tabs-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 10, flexWrap: 'wrap' }}>
        <div className="tabs">
          {['subjects', 'sections', 'enrollments'].map(t => (
            <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
              {t === 'subjects' ? '📚 Subjects' : t === 'sections' ? '🏫 Sections' : '📋 Enrollment'}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={openAdd}>＋ Add {tabLabel[tab]}</button>
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <h3>{tabLabel[tab]}s <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.85rem' }}>({currentData.length})</span></h3>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /> Loading…</div>
        ) : currentData.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{tab === 'subjects' ? '📚' : tab === 'sections' ? '🏫' : '📋'}</div>
            <p>No {tabLabel[tab].toLowerCase()}s yet. Add one!</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-scroll desktop-table">
              <table>
                {tab === 'subjects' && (
                  <>
                    <thead><tr><th>Code</th><th>Subject Name</th><th>Grade Level</th><th>Units</th><th>Description</th><th>Actions</th></tr></thead>
                    <tbody>
                      {subjects.map(s => (
                        <tr key={s.id}>
                          <td><code style={{ color: 'var(--accent-teal)' }}>{s.code}</code></td>
                          <td><strong>{s.name}</strong></td>
                          <td>{s.grade_level}</td>
                          <td>{s.units}</td>
                          <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{s.description || '—'}</td>
                          <td><div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-sm btn-secondary" onClick={() => openEdit(s)}>✏️</button>
                            <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(s)}>🗑</button>
                          </div></td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
                {tab === 'sections' && (
                  <>
                    <thead><tr><th>Name</th><th>Grade Level</th><th>Adviser</th><th>Room</th><th>School Year</th><th>Enrolled</th><th>Actions</th></tr></thead>
                    <tbody>
                      {sections.map(s => (
                        <tr key={s.id}>
                          <td><strong>{s.name}</strong></td>
                          <td>{s.grade_level}</td>
                          <td>{s.adviser || '—'}</td>
                          <td>{s.room || '—'}</td>
                          <td>{s.school_year}</td>
                          <td><span className="badge badge-blue">{s.enrollments_count}</span></td>
                          <td><div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-sm btn-secondary" onClick={() => openEdit(s)}>✏️</button>
                            <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(s)}>🗑</button>
                          </div></td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
                {tab === 'enrollments' && (
                  <>
                    <thead><tr><th>Learner</th><th>Section</th><th>School Year</th><th>Status</th><th>Enrolled On</th><th>Actions</th></tr></thead>
                    <tbody>
                      {enrollments.map(e => (
                        <tr key={e.id}>
                          <td><strong>{e.learner_detail?.full_name || `Learner #${e.learner}`}</strong></td>
                          <td>{e.section_detail ? `${e.section_detail.grade_level} – ${e.section_detail.name}` : `Section #${e.section}`}</td>
                          <td>{e.school_year}</td>
                          <td><span className={statusBadge(e.status)}>{e.status}</span></td>
                          <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {new Date(e.enrolled_at).toLocaleDateString('en-PH')}
                          </td>
                          <td><div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-sm btn-secondary" onClick={() => openEdit(e)}>✏️</button>
                            <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(e)}>🗑</button>
                          </div></td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mobile-cards">
              {currentData.map(item => (
                <div className="mobile-card" key={item.id}>
                  <div className="mobile-card-header">
                    <div className="mobile-card-title">
                      {tab === 'subjects' && item.name}
                      {tab === 'sections' && `${item.grade_level} – ${item.name}`}
                      {tab === 'enrollments' && (item.learner_detail?.full_name || `Learner #${item.learner}`)}
                    </div>
                    {tab === 'subjects' && <code style={{ color: 'var(--accent-teal)', fontSize: '0.8rem' }}>{item.code}</code>}
                    {tab === 'sections' && <span className="badge badge-blue">{item.enrollments_count} enrolled</span>}
                    {tab === 'enrollments' && <span className={statusBadge(item.status)}>{item.status}</span>}
                  </div>
                  {tab === 'subjects' && (
                    <div className="mobile-card-row"><span>Grade / Units</span><span>{item.grade_level} • {item.units} units</span></div>
                  )}
                  {tab === 'sections' && (
                    <>
                      <div className="mobile-card-row"><span>Adviser</span><span>{item.adviser || '—'}</span></div>
                      <div className="mobile-card-row"><span>S.Y.</span><span>{item.school_year}</span></div>
                    </>
                  )}
                  {tab === 'enrollments' && (
                    <div className="mobile-card-row">
                      <span>Section</span>
                      <span>{item.section_detail ? `${item.section_detail.grade_level} – ${item.section_detail.name}` : '—'}</span>
                    </div>
                  )}
                  <div className="mobile-card-actions">
                    <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => openEdit(item)}>✏️ Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(item)}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <Modal
          title={`${editing ? 'Edit' : 'Add'} ${tabLabel[tab]}`}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : 'Save'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {tab === 'subjects' && <>
                <div className="form-group"><label>Code *</label><input required value={form.code || ''} onChange={e => sf('code', e.target.value)} placeholder="e.g. MATH-7"/></div>
                <div className="form-group"><label>Name *</label><input required value={form.name || ''} onChange={e => sf('name', e.target.value)} placeholder="e.g. Mathematics 7"/></div>
                <div className="form-group"><label>Grade Level</label><select value={form.grade_level || 'Grade 7'} onChange={e => sf('grade_level', e.target.value)}>{GRADE_LEVELS.map(g => <option key={g}>{g}</option>)}</select></div>
                <div className="form-group"><label>Units</label><input type="number" step="0.5" min="0.5" value={form.units || 1} onChange={e => sf('units', e.target.value)}/></div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Description</label><textarea rows={2} value={form.description || ''} onChange={e => sf('description', e.target.value)}/></div>
              </>}
              {tab === 'sections' && <>
                <div className="form-group"><label>Section Name *</label><input required value={form.name || ''} onChange={e => sf('name', e.target.value)} placeholder="e.g. Rizal"/></div>
                <div className="form-group"><label>Grade Level</label><select value={form.grade_level || 'Grade 7'} onChange={e => sf('grade_level', e.target.value)}>{GRADE_LEVELS.map(g => <option key={g}>{g}</option>)}</select></div>
                <div className="form-group"><label>Adviser</label><input value={form.adviser || ''} onChange={e => sf('adviser', e.target.value)} placeholder="Teacher name"/></div>
                <div className="form-group"><label>Room</label><input value={form.room || ''} onChange={e => sf('room', e.target.value)} placeholder="e.g. Room 101"/></div>
                <div className="form-group"><label>School Year</label><input value={form.school_year || CURRENT_SY} onChange={e => sf('school_year', e.target.value)}/></div>
              </>}
              {tab === 'enrollments' && <>
                <div className="form-group"><label>Learner ID (number)</label><input type="number" required value={form.learner || ''} onChange={e => sf('learner', e.target.value)} placeholder="Learner ID"/></div>
                <div className="form-group"><label>Section</label>
                  <select value={form.section || ''} onChange={e => sf('section', e.target.value)}>
                    <option value="">Select section</option>
                    {sections.map(s => <option key={s.id} value={s.id}>{s.grade_level} – {s.name}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>School Year</label><input value={form.school_year || CURRENT_SY} onChange={e => sf('school_year', e.target.value)}/></div>
                <div className="form-group"><label>Status</label>
                  <select value={form.status || 'Enrolled'} onChange={e => sf('status', e.target.value)}>
                    <option>Enrolled</option><option>Dropped</option><option>Completed</option>
                  </select>
                </div>
              </>}
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={`Delete ${tabLabel[tab]}?`}
          message={`This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
