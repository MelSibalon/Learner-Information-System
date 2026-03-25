export default function ConfirmDialog({ title, message, onConfirm, onCancel, danger = true }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal confirm-modal">
        <div className="modal-body">
          <div className="confirm-icon">{danger ? '🗑️' : '❓'}</div>
          <h4>{title}</h4>
          <p>{message}</p>
        </div>
        <div className="modal-footer" style={{ justifyContent: 'center', gap: 12 }}>
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {danger ? '🗑 Delete' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}
