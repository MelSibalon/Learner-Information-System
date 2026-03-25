import { useState, useEffect } from 'react'
import { learnersApi } from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../components/Toast'
import { statusBadge } from '../components/utils'

const GRADE_LEVELS = ['Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6',
                      'Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12']
const EMPTY_FORM = {
  learner_id: '', first_name: '', last_name: '', middle_name: '',
  gender: 'M', date_of_birth: '', grade_level: 'Grade 7', section: '',
  address: '', contact_number: '', guardian_name: '', guardian_contact: '', status: 'Active'
}

export default function Learners() {
  const toast = useToast()
  const [learners, setLearners] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterGrade, setFilterGrade] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const fetchLearners = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (filterGrade) params.grade_level = filterGrade
      if (filterStatus) params.status = filterStatus
      const res = await learnersApi.getAll(params)
      setLearners(Array.isArray(res.data) ? res.data : res.data.results || [])
    } catch {
      toast.error('Load Failed', 'Could not fetch learner records.')
      setLearners([])
    }
    setLoading(false)
  }

  useEffect(() => { fetchLearners() }, [search, filterGrade, filterStatus])

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true) }
  const openEdit = (l) => { setEditing(l); setForm({ ...l }); setShowModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      if (editing) {
        await learnersApi.update(editing.id, form)
        toast.success('Learner Updated', `${form.first_name} ${form.last_name} has been updated.`)
      } else {
        await learnersApi.create(form)
        toast.success('Learner Added', `${form.first_name} ${form.last_name} has been added.`)
      }
      setShowModal(false)
      fetchLearners()
    } catch (err) {
      const msg = err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Please check all fields.'
      toast.error('Save Failed', msg)
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    try {
      await learnersApi.delete(deleteTarget.id)
      toast.success('Deleted', `${deleteTarget.full_name} has been removed.`)
      setDeleteTarget(null)
      fetchLearners()
    } catch {
      toast.error('Delete Failed', 'Could not delete this learner.')
      setDeleteTarget(null)
    }
  }

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div>
      <div className="page-title">
        <h2>Learners</h2>
        <p>Manage all enrolled learners in the system</p>
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <h3>All Learners <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.85rem' }}>({learners.length})</span></h3>
          <div className="table-actions">
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input placeholder="Search name or ID…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select value={filterGrade} onChange={e => setFilterGrade(e.target.value)}>
              <option value="">All Grades</option>
              {GRADE_LEVELS.map(g => <option key={g}>{g}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              <option>Active</option><option>Inactive</option>
              <option>Graduated</option><option>Transferred</option>
            </select>
            <button className="btn btn-primary" onClick={openAdd}>＋ Add Learner</button>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /> Loading learners…</div>
        ) : learners.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎓</div>
            <p>No learners found. Add your first learner!</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-scroll desktop-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Full Name</th><th>Grade</th>
                    <th>Section</th><th>Gender</th><th>Guardian</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {learners.map(l => (
                    <tr key={l.id}>
                      <td><code style={{ fontSize: '0.8rem', color: 'var(--accent-blue)' }}>{l.learner_id}</code></td>
                      <td><strong>{l.full_name}</strong></td>
                      <td>{l.grade_level}</td>
                      <td>{l.section || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                      <td><span className={statusBadge(l.gender === 'M' ? 'Male' : 'Female')}>{l.gender === 'M' ? 'Male' : 'Female'}</span></td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{l.guardian_name || '—'}</td>
                      <td><span className={statusBadge(l.status)}>{l.status}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => openEdit(l)}>✏️ Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(l)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mobile-cards">
              {learners.map(l => (
                <div className="mobile-card" key={l.id}>
                  <div className="mobile-card-header">
                    <div>
                      <div className="mobile-card-title">{l.full_name}</div>
                      <code style={{ fontSize: '0.75rem', color: 'var(--accent-blue)' }}>{l.learner_id}</code>
                    </div>
                    <span className={statusBadge(l.status)}>{l.status}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span>Grade Level</span><span>{l.grade_level}{l.section ? ` — ${l.section}` : ''}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span>Gender</span>
                    <span className={statusBadge(l.gender === 'M' ? 'Male' : 'Female')}>{l.gender === 'M' ? 'Male' : 'Female'}</span>
                  </div>
                  {l.guardian_name && <div className="mobile-card-row"><span>Guardian</span><span>{l.guardian_name}</span></div>}
                  <div className="mobile-card-actions">
                    <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => openEdit(l)}>✏️ Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => setDeleteTarget(l)}>🗑 Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <Modal
          title={editing ? `Edit — ${editing.full_name}` : 'Add New Learner'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : 'Save Learner'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Learner ID *</label>
                <input required value={form.learner_id} onChange={e => setField('learner_id', e.target.value)} placeholder="e.g. LRN-2025-001" />
              </div>
              <div className="form-group">
                <label>Grade Level *</label>
                <select value={form.grade_level} onChange={e => setField('grade_level', e.target.value)}>
                  {GRADE_LEVELS.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>First Name *</label>
                <input required value={form.first_name} onChange={e => setField('first_name', e.target.value)} placeholder="First name" />
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input required value={form.last_name} onChange={e => setField('last_name', e.target.value)} placeholder="Last name" />
              </div>
              <div className="form-group">
                <label>Middle Name</label>
                <input value={form.middle_name || ''} onChange={e => setField('middle_name', e.target.value)} placeholder="Middle name" />
              </div>
              <div className="form-group">
                <label>Section</label>
                <input value={form.section || ''} onChange={e => setField('section', e.target.value)} placeholder="e.g. Rizal" />
              </div>
              <div className="form-group">
                <label>Gender *</label>
                <select value={form.gender} onChange={e => setField('gender', e.target.value)}>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date of Birth *</label>
                <input required type="date" value={form.date_of_birth} onChange={e => setField('date_of_birth', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={e => setField('status', e.target.value)}>
                  <option>Active</option><option>Inactive</option>
                  <option>Graduated</option><option>Transferred</option>
                </select>
              </div>
              <div className="form-group">
                <label>Contact No.</label>
                <input value={form.contact_number || ''} onChange={e => setField('contact_number', e.target.value)} placeholder="09XX-XXX-XXXX" />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Address</label>
                <input value={form.address || ''} onChange={e => setField('address', e.target.value)} placeholder="Full address" />
              </div>
              <div className="form-group">
                <label>Guardian Name</label>
                <input value={form.guardian_name || ''} onChange={e => setField('guardian_name', e.target.value)} placeholder="Parent / Guardian" />
              </div>
              <div className="form-group">
                <label>Guardian Contact</label>
                <input value={form.guardian_contact || ''} onChange={e => setField('guardian_contact', e.target.value)} placeholder="09XX-XXX-XXXX" />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirm Delete */}
      {deleteTarget && (
        <ConfirmDialog
          title="Delete Learner?"
          message={`This will permanently remove "${deleteTarget.full_name}" from the system.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
