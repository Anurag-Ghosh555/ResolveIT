import { useState } from 'react'

const PRIORITY_CLASSES = {
  Critical: 'badge-critical', High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low',
  critical: 'badge-critical', high: 'badge-high', medium: 'badge-medium', low: 'badge-low',
}

const STATUS_CLASSES = {
  Resolved: 'badge-resolved', 'In Progress': 'badge-progress', Pending: 'badge-pending',
  resolved: 'badge-resolved', progress: 'badge-progress', pending: 'badge-pending', in_progress: 'badge-progress',
}

const STATUS_LABELS = {
  resolved: 'Resolved', progress: 'In Progress', pending: 'Pending', in_progress: 'In Progress',
  Resolved: 'Resolved', 'In Progress': 'In Progress', Pending: 'Pending',
}

export default function ComplaintCard({ c, onUp }) {
  const [voted, setVoted] = useState(c.upvoted || false)
  const [votes, setVotes] = useState(c.votes || c.upvotes || 0)

  const handleUpvote = () => {
    if (onUp) onUp(c.id || c._id)
    setVoted(v => !v)
    setVotes(n => voted ? n - 1 : n + 1)
  }

  const priority = c.priority || ''
  const status = c.status || ''
  const progressPct = c.progress !== undefined ? c.progress : (
    status === 'resolved' || status === 'Resolved' ? 100 :
    status === 'progress' || status === 'In Progress' || status === 'in_progress' ? 55 : 10
  )

  return (
    <div className="issue-card">
      {/* Top Row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className={`badge ${PRIORITY_CLASSES[priority] || 'badge-tag'}`}>
            {priority.charAt(0).toUpperCase() + priority.slice(1)}
          </span>
          <span className={`badge ${STATUS_CLASSES[status] || 'badge-tag'}`}>
            {STATUS_LABELS[status] || status}
          </span>
        </div>

        {/* Upvote */}
        <button
          onClick={handleUpvote}
          className={`upvote-btn ${voted ? 'voted' : ''}`}
        >
          <span style={{ fontSize: 14, transition: 'var(--transition)', transform: voted ? 'scale(1.3)' : 'scale(1)', display: 'inline-block' }}>▲</span>
          {votes}
        </button>
      </div>

      {/* Tracking ID */}
      {(c.trackingId || c.id) && (
        <div style={{ fontSize: 11, color: 'var(--white-muted)', fontFamily: 'monospace', marginBottom: 10 }}>
          {c.trackingId || c.id}
        </div>
      )}

      {/* Title */}
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 8, lineHeight: 1.3 }}>
        {c.title}
      </div>

      {/* Description */}
      {(c.body || c.desc || c.description) && (
        <div style={{
          fontSize: 13, color: 'var(--white-dim)', lineHeight: 1.6, marginBottom: 14,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {c.body || c.desc || c.description}
        </div>
      )}

      {/* Tags */}
      {(c.area || c.type || c.dept || c.category) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
          {[c.area, c.category || c.type, c.dept].filter(Boolean).map((tag, i) => (
            <span key={i} className="badge badge-tag">{tag}</span>
          ))}
          {c.tags?.map((tag, i) => (
            <span key={`t-${i}`} className="badge badge-tag">{tag}</span>
          ))}
        </div>
      )}

      {/* Meta */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {c.department || c.dept ? (
          <div style={{ fontSize: 12, color: 'var(--white-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
            🏛 {c.department || c.dept}
          </div>
        ) : <div />}
        <div style={{ fontSize: 11, color: 'var(--white-muted)' }}>
          {c.time || c.submittedDate || ''}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-bar" style={{ marginTop: 14 }}>
        <div className="progress-fill" style={{ width: `${progressPct}%` }}></div>
      </div>
    </div>
  )
}
