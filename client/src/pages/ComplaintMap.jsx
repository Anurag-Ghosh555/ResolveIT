import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const MAP_MARKERS = [
  { x: 20, y: 25, status: 'progress',  title: 'Street light out',        area: 'North Zone',   category: 'Electricity' },
  { x: 35, y: 40, status: 'pending',   title: 'Pothole cluster',          area: 'Downtown',     category: 'Roads' },
  { x: 50, y: 60, status: 'resolved',  title: 'Garbage cleared',          area: 'Central',      category: 'Sanitation' },
  { x: 65, y: 30, status: 'pending',   title: 'Water leakage',            area: 'East District',category: 'Water' },
  { x: 75, y: 55, status: 'progress',  title: 'Park pathway broken',      area: 'West District',category: 'Parks' },
  { x: 25, y: 70, status: 'pending',   title: 'Drainage overflow',        area: 'South Zone',   category: 'Drainage' },
  { x: 80, y: 20, status: 'resolved',  title: 'Road cave-in fixed',       area: 'North Zone',   category: 'Roads' },
  { x: 45, y: 80, status: 'pending',   title: 'Manhole uncovered',        area: 'West District',category: 'Roads' },
  { x: 60, y: 70, status: 'progress',  title: 'Trees blocking signs',     area: 'East District',category: 'Parks' },
  { x: 15, y: 50, status: 'resolved',  title: 'Power restored',           area: 'South Zone',   category: 'Electricity' },
  { x: 85, y: 75, status: 'pending',   title: 'No water supply',          area: 'East District',category: 'Water' },
  { x: 40, y: 15, status: 'resolved',  title: 'Street cleaned',           area: 'Downtown',     category: 'Sanitation' },
  { x: 70, y: 45, status: 'progress',  title: 'Pipe burst repair',        area: 'Central',      category: 'Water' },
  { x: 55, y: 35, status: 'pending',   title: 'Stray dog menace',         area: 'Downtown',     category: 'Other' },
  { x: 30, y: 85, status: 'resolved',  title: 'Drainage fixed',           area: 'South Zone',   category: 'Drainage' },
]

const STATUS_COLOR = {
  pending:  'var(--status-pending)',
  progress: 'var(--status-progress)',
  resolved: 'var(--status-resolved)',
}
const STATUS_LABEL = { pending: 'Pending', progress: 'In Progress', resolved: 'Resolved' }
const STATUS_BADGE = { pending: 'badge-pending', progress: 'badge-progress', resolved: 'badge-resolved' }

const TOP_AREAS = [
  { name: 'Downtown',      count: 342, pct: 85 },
  { name: 'North Zone',    count: 287, pct: 71 },
  { name: 'East District', count: 215, pct: 53 },
  { name: 'South Zone',    count: 198, pct: 49 },
]

export default function ComplaintMap() {
  const [mapFilter, setMapFilter] = useState('all')
  const [detail, setDetail] = useState(null)
  const [hoveredMarker, setHoveredMarker] = useState(null)

  const visible = MAP_MARKERS.filter(m => mapFilter === 'all' || m.status === mapFilter)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--teal-deep)', position: 'relative' }}>
      <div className="bg-orbs"><div className="orb orb-1"></div><div className="orb orb-2"></div></div>
      <div className="bg-grid"></div>

      <div style={{ position: 'relative', zIndex: 1, paddingTop: 80 }}>
        <Navbar />

        <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <div className="section-label">Live City Map</div>
            <h1 className="section-title" style={{ fontSize: 'clamp(24px,4vw,40px)' }}>
              Issue <span className="gradient-text">Heatmap</span>
            </h1>
          </div>

          {/* Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>

            {/* ===== MAP AREA ===== */}
            <div style={{ position: 'relative', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', height: 600 }}>
              {/* Map canvas */}
              <div style={{ width: '100%', height: '100%', position: 'relative', background: 'linear-gradient(135deg, #011c27 0%, #022d3d 50%, #011c27 100%)' }}>
                {/* Grid overlay */}
                <div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: 'linear-gradient(rgba(0,212,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.05) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}></div>
                {/* Road overlay */}
                <div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: 'linear-gradient(rgba(0,212,255,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(0,212,255,0.12) 2px, transparent 2px)',
                  backgroundSize: '120px 120px',
                }}></div>

                {/* Filter Controls */}
                <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 20 }}>
                  {['all', 'pending', 'progress', 'resolved'].map(f => (
                    <button key={f}
                      onClick={() => setMapFilter(f)}
                      style={{
                        padding: '8px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                        cursor: 'pointer', border: '1px solid',
                        fontFamily: 'var(--font-body)', transition: 'var(--transition)',
                        background: mapFilter === f ? 'var(--cyan-pale)' : 'var(--glass-strong)',
                        borderColor: mapFilter === f ? 'var(--cyan)' : 'var(--glass-border)',
                        color: mapFilter === f ? 'var(--cyan)' : 'var(--white-dim)',
                        backdropFilter: 'blur(12px)',
                      }}
                    >
                      {f === 'all' ? 'All Issues' : f === 'progress' ? 'In Progress' : STATUS_LABEL[f]}
                    </button>
                  ))}
                </div>

                {/* Markers */}
                {MAP_MARKERS.map((m, i) => {
                  const isVisible = mapFilter === 'all' || m.status === mapFilter
                  const isHovered = hoveredMarker === i
                  return (
                    <div key={i}
                      style={{
                        position: 'absolute', left: `${m.x}%`, top: `${m.y}%`,
                        transform: 'translate(-50%, -50%)', cursor: 'pointer', zIndex: 10,
                        display: isVisible ? 'block' : 'none',
                      }}
                      onMouseEnter={() => setHoveredMarker(i)}
                      onMouseLeave={() => setHoveredMarker(null)}
                      onClick={() => setDetail(m)}
                    >
                      <div className={`marker-pin marker-${m.status}`}
                        style={{ transform: isHovered ? 'scale(1.4)' : 'scale(1)', transition: 'var(--transition)' }}>
                        {i + 1}
                      </div>

                      {/* Tooltip */}
                      {isHovered && (
                        <div style={{
                          position: 'absolute', bottom: 'calc(100% + 10px)', left: '50%', transform: 'translateX(-50%)',
                          background: 'var(--glass-strong)', border: '1px solid var(--glass-border)',
                          backdropFilter: 'blur(20px)', padding: '10px 14px', borderRadius: 10,
                          whiteSpace: 'nowrap', fontSize: 12, pointerEvents: 'none', zIndex: 30,
                          animation: 'fadeIn 0.15s ease',
                        }}>
                          <div style={{ fontWeight: 700, marginBottom: 4 }}>{m.title}</div>
                          <div style={{ fontSize: 11, color: 'var(--white-muted)' }}>{m.area} · {m.category}</div>
                          <div style={{ fontSize: 11, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span className="dot" style={{ background: STATUS_COLOR[m.status] }}></span>
                            {STATUS_LABEL[m.status]}
                          </div>
                          {/* Arrow */}
                          <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', borderWidth: 6, borderStyle: 'solid', borderColor: 'var(--teal-surface) transparent transparent transparent' }}></div>
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Detail Panel */}
                {detail && (
                  <div style={{
                    position: 'absolute', bottom: 16, right: 16, width: 260,
                    background: 'var(--glass-strong)', backdropFilter: 'blur(20px)',
                    border: '1px solid var(--glass-border)', borderRadius: 'var(--radius)',
                    padding: 16, zIndex: 30, animation: 'slideInRight 0.3s ease',
                  }}>
                    <button onClick={() => setDetail(null)} style={{
                      position: 'absolute', top: 10, right: 10, width: 24, height: 24,
                      borderRadius: '50%', background: 'var(--teal-surface)', border: 'none',
                      color: 'var(--white-dim)', cursor: 'pointer', fontSize: 12,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>✕</button>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, marginBottom: 10, paddingRight: 28 }}>{detail.title}</div>
                    <div>
                      <span className={`badge ${STATUS_BADGE[detail.status]}`}>{STATUS_LABEL[detail.status]}</span>
                      <div style={{ marginTop: 10, fontSize: 13, color: 'var(--white-muted)' }}>
                        <div style={{ marginBottom: 6 }}>📍 {detail.area}</div>
                        <div style={{ marginBottom: 6 }}>🏷️ {detail.category}</div>
                        <div>Reported by community</div>
                      </div>
                      <Link to="/submit" style={{ textDecoration: 'none' }}>
                        <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}>Add Similar Report</button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ===== SIDEBAR ===== */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Total Issues */}
              <div style={{ padding: 20, borderRadius: 'var(--radius)', background: 'var(--glass)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)' }}>
                <div style={{ fontSize: 12, color: 'var(--white-muted)', fontWeight: 500, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Issues</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800 }}>2,847</div>
                <div style={{ fontSize: 12, color: 'var(--status-resolved)', marginTop: 4 }}>↑ 12% this month</div>
              </div>

              {/* Legend */}
              <div className="glass-card" style={{ padding: 20 }}>
                <div style={{ fontSize: 12, color: 'var(--white-muted)', fontWeight: 500, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status Legend</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { color: 'var(--status-pending)',  label: 'Pending (842)' },
                    { color: 'var(--status-progress)', label: 'In Progress (674)' },
                    { color: 'var(--status-resolved)', label: 'Resolved (1,331)' },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }}></div>
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Areas */}
              <div className="glass-card" style={{ padding: 20 }}>
                <div style={{ fontSize: 12, color: 'var(--white-muted)', fontWeight: 500, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Top Areas</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {TOP_AREAS.map(area => (
                    <div key={area.name}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                        <span>{area.name}</span>
                        <span style={{ color: 'var(--cyan)' }}>{area.count}</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${area.pct}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <Link to="/submit" style={{ textDecoration: 'none' }}>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  + Report Issue Here
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .map-layout-grid { grid-template-columns: 1fr !important; }
          .map-area-height { height: 420px !important; }
        }
      `}</style>
    </div>
  )
}
