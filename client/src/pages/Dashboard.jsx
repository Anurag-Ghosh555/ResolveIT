import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ComplaintCard from '../components/ComplaintCard'
import { usersAPI } from '../services/api'

const DEFAULT_USER = {
  name: 'Anurag Ghosh',
  email: 'ag9490@srmist.edu.in',
  avatar: 'AG',
  complaintsSubmitted: 24,
  complaintsResolved: 18,
  complaintsInProgress: 2,
  complaintsPending: 4,
  reputation: 847,
  joinedDate: '2024-01-15T00:00:00Z',
}

const MOCK_NOTIFICATIONS = [
  { id: 1, icon: '✅', title: 'Issue Resolved: Pothole on MG Road', body: 'The Roads Department has marked your complaint (RIT-20240312) as resolved. Rate your experience?', time: '2 hours ago', unread: true },
  { id: 2, icon: '🔔', title: 'Status Update: Street Light Complaint', body: 'Your complaint (RIT-20240318) has been assigned to Technician Rajan. Expected fix: within 48 hours.', time: '1 day ago', unread: true },
  { id: 3, icon: '👍', title: 'Community Upvote Milestone', body: 'Your report about Drainage on 5th Cross reached 50 upvotes! It has been escalated for priority review.', time: '2 days ago', unread: true },
  { id: 4, icon: '🤖', title: 'AI Duplicate Detected', body: 'A similar report exists for water leakage in your area. Your report has been merged and you\'ll receive shared updates.', time: '4 days ago', unread: false },
  { id: 5, icon: '⭐', title: 'Reputation Milestone: 800 Points!', body: 'You\'ve earned 800 reputation points. You\'re now a Civic Champion. New privileges unlocked!', time: '1 week ago', unread: false },
]

const MOCK_COMPLAINTS = [
  { id: 'RIT-001', trackingId: 'RIT-20240312', title: 'Pothole on MG Road', category: 'roads', area: 'Downtown', dept: 'Roads Department', priority: 'critical', status: 'resolved', votes: 247, time: '2h ago', progress: 100 },
  { id: 'RIT-002', trackingId: 'RIT-20240318', title: 'Street light not working near City Park', category: 'electricity', area: 'North Zone', dept: 'Electricity Department', priority: 'high', status: 'progress', votes: 134, time: '1d ago', progress: 60 },
  { id: 'RIT-003', trackingId: 'RIT-20240320', title: 'Overflowing drainage on 5th Cross', category: 'sanitation', area: 'South Zone', dept: 'Drainage Department', priority: 'critical', status: 'pending', votes: 312, time: '3d ago', progress: 15 },
  { id: 'RIT-004', trackingId: 'RIT-20240319', title: 'Garbage pile near central bus stand', category: 'sanitation', area: 'Central', dept: 'Sanitation Department', priority: 'high', status: 'resolved', votes: 98, time: '5d ago', progress: 100 },
  { id: 'RIT-005', trackingId: 'RIT-20240321', title: 'Water supply disruption — 3rd sector', category: 'water', area: 'East District', dept: 'Water Board', priority: 'critical', status: 'progress', votes: 521, time: '1d ago', progress: 45 },
  { id: 'RIT-006', trackingId: 'RIT-20240322', title: 'Broken park bench and pathways', category: 'other', area: 'West District', dept: 'Parks Department', priority: 'medium', status: 'pending', votes: 67, time: '4d ago', progress: 0 },
]

const TABS = ['overview', 'complaints', 'notifications', 'profile']

export default function Dashboard() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [user, setUser] = useState(() => {
    try { const s = localStorage.getItem('user'); return s ? JSON.parse(s) : DEFAULT_USER }
    catch { return DEFAULT_USER }
  })
  const [recentComplaints, setRecentComplaints] = useState(MOCK_COMPLAINTS)
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)
  const [activeTab, setActiveTab] = useState('overview')
  const [isLoading, setIsLoading] = useState(true)

  // Read ?tab=... from URL
  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab && TABS.includes(tab)) setActiveTab(tab)
  }, [searchParams])

  // Fetch real data
  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (!token) { navigate('/login'); return }

    const fetchData = async () => {
      try {
        setIsLoading(true)
        const profileRes = await usersAPI.getProfile()
        const fu = profileRes.data.data.user

        const complaintsRes = await usersAPI.getComplaints()
        const fc = complaintsRes.data.data.complaints.map(c => ({
          id: c.id || c._id,
          trackingId: c.trackingId,
          title: c.title,
          category: c.category,
          area: c.area || 'Central',
          dept: c.assignedTo || 'Unassigned',
          status: c.status,
          priority: c.priority,
          votes: c.upvotes || 0,
          time: c.createdAt ? c.createdAt.split('T')[0] : 'N/A',
          progress: c.status === 'resolved' ? 100 : c.status === 'in_progress' ? 55 : 10,
        }))

        const notifRes = await usersAPI.getNotifications()
        const fn = notifRes.data.data.notifications.map(n => ({
          id: n._id,
          icon: n.type.includes('resolve') ? '✅' : n.type.includes('upvote') ? '👍' : '🔔',
          title: n.message,
          body: '',
          time: n.timeAgo || 'Just now',
          unread: !n.isRead,
        }))

        const updatedUser = {
          ...fu,
          avatar: fu.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          joinedDate: fu.createdAt || new Date().toISOString(),
          complaintsSubmitted: complaintsRes.data.data.summary?.total || fc.length,
          complaintsResolved: complaintsRes.data.data.summary?.resolved || 0,
          complaintsInProgress: complaintsRes.data.data.summary?.inProgress || 0,
          complaintsPending: complaintsRes.data.data.summary?.pending || 0,
          reputation: fu.reputation || 0,
        }
        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setRecentComplaints(fc.length ? fc : MOCK_COMPLAINTS)
        setNotifications(fn.length ? fn : MOCK_NOTIFICATIONS)
      } catch (err) {
        if (err.response?.status === 401) navigate('/login')
        // else use mocks already set
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [navigate])

  const unreadCount = notifications.filter(n => n.unread).length

  /* ---- profile form state ---- */
  const [profileForm, setProfileForm] = useState({ name: user.name, phone: '', area: 'Tamil Nadu', lang: 'English' })
  const [emailNotif, setEmailNotif] = useState(true)
  const [smsNotif, setSmsNotif] = useState(false)
  const [communityNotif, setCommunityNotif] = useState(true)

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--teal-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: 36, height: 36, margin: '0 auto 16px' }}></div>
          <p style={{ color: 'var(--white-muted)', fontSize: 14 }}>Loading dashboard…</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--teal-deep)', position: 'relative' }}>
      <div className="bg-orbs"><div className="orb orb-1"></div><div className="orb orb-2"></div><div className="orb orb-3"></div></div>
      <div className="bg-grid"></div>

      <div style={{ position: 'relative', zIndex: 1, paddingTop: 80 }}>
        <Navbar />

        <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>

          {/* ===== HEADER ===== */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800 }}>
                Welcome back, <span className="gradient-text">{user.name?.split(' ')[0]}</span> 👋
              </div>
              <div style={{ fontSize: 14, color: 'var(--white-muted)', marginTop: 4 }}>
                Civic Contributor · Member since {new Date(user.joinedDate).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div className="rep-badge">⭐ {user.reputation} Reputation</div>
              <Link to="/submit" style={{ textDecoration: 'none' }}>
                <button className="btn btn-primary">+ New Report</button>
              </Link>
            </div>
          </div>

          {/* ===== METRIC CARDS ===== */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            {[
              { icon: '📋', num: user.complaintsSubmitted, label: 'Issues Submitted', color: 'var(--cyan)' },
              { icon: '✅', num: user.complaintsResolved,  label: 'Resolved',          color: 'var(--status-resolved)' },
              { icon: '⏳', num: user.complaintsPending,   label: 'Pending',           color: 'var(--status-pending)' },
              { icon: '⭐', num: user.reputation,          label: 'Reputation',        color: 'var(--priority-high)' },
            ].map((m, i) => (
              <div key={i} className="metric-card">
                <div style={{ fontSize: 22, marginBottom: 12 }}>{m.icon}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, lineHeight: 1, marginBottom: 4, color: m.color }}>{m.num}</div>
                <div style={{ fontSize: 13, color: 'var(--white-muted)' }}>{m.label}</div>
              </div>
            ))}
          </div>

          {/* ===== TAB BAR ===== */}
          <div className="tab-bar" style={{ marginBottom: 24 }}>
            {[
              { id: 'overview',       label: 'Overview' },
              { id: 'complaints',     label: 'My Complaints' },
              { id: 'notifications',  label: <>Notifications{unreadCount > 0 && <span style={{ background: 'var(--priority-critical)', color: 'white', fontSize: 10, padding: '1px 5px', borderRadius: 10, marginLeft: 6 }}>{unreadCount}</span>}</> },
              { id: 'profile',        label: 'Profile' },
            ].map(tab => (
              <button key={tab.id} className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.id)}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ===== OVERVIEW TAB ===== */}
          {activeTab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
              {/* Left: Recent Activity */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>Recent Activity</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('complaints')}>View all</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {recentComplaints.slice(0, 4).map((c, i) => {
                    const dotColor = c.status === 'resolved' ? 'var(--status-resolved)' : c.status === 'progress' || c.status === 'In Progress' || c.status === 'in_progress' ? 'var(--status-progress)' : 'var(--status-pending)'
                    const badgeCls = c.status === 'resolved' || c.status === 'Resolved' ? 'badge-resolved' : c.status === 'progress' || c.status === 'In Progress' || c.status === 'in_progress' ? 'badge-progress' : 'badge-pending'
                    const badgeLabel = c.status === 'resolved' || c.status === 'Resolved' ? 'Resolved' : c.status === 'progress' || c.status === 'in_progress' ? 'In Progress' : c.status === 'In Progress' ? 'In Progress' : 'Pending'
                    return (
                      <div key={c.id} className="activity-item">
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 4 }}>
                          <span className="dot" style={{ background: dotColor }}></span>
                          {i < 3 && <div className="activity-line"></div>}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{c.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--white-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className={`badge ${badgeCls}`}>{badgeLabel}</span>
                            <span>{c.dept || c.department}</span>
                            <span>{c.time}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Right: Quick Stats */}
              <div>
                <div style={{ marginBottom: 16 }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>Quick Stats</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Resolution Rate', val: `${user.complaintsSubmitted > 0 ? Math.round((user.complaintsResolved / user.complaintsSubmitted) * 100) : 75}%`, pct: user.complaintsSubmitted > 0 ? (user.complaintsResolved / user.complaintsSubmitted) * 100 : 75, color: 'var(--status-resolved)' },
                    { label: 'Avg. Resolution Time', val: '3.8 days', pct: 60, color: 'var(--cyan)' },
                    { label: 'Community Upvotes Received', val: '312', pct: 90, fillGrad: 'linear-gradient(90deg, var(--priority-high), var(--priority-critical))' },
                  ].map(stat => (
                    <div key={stat.label} className="glass-card" style={{ padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                        <span>{stat.label}</span>
                        <span style={{ color: stat.color || 'var(--priority-high)', fontWeight: 700 }}>{stat.val}</span>
                      </div>
                      <div className="progress-bar" style={{ height: 5 }}>
                        <div className="progress-fill" style={{ width: `${stat.pct}%`, background: stat.fillGrad || undefined }}></div>
                      </div>
                    </div>
                  ))}

                  {/* Mini bar chart */}
                  <div className="glass-card" style={{ padding: 16 }}>
                    <div style={{ fontSize: 12, color: 'var(--white-muted)', marginBottom: 10 }}>Monthly Submissions</div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 50 }}>
                      {[40, 70, 55, 90, 100, 80].map((h, i) => (
                        <div key={i} style={{
                          flex: 1, borderRadius: '4px 4px 0 0',
                          background: i === 4 ? 'linear-gradient(180deg, var(--cyan), var(--cyan-dim))' : 'var(--cyan-pale)',
                          height: `${h}%`,
                        }}></div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                      {['N','D','J','F','M','A'].map((m, i) => (
                        <div key={m} style={{ flex: 1, textAlign: 'center', fontSize: 9, color: i === 4 ? 'var(--cyan)' : 'var(--white-muted)' }}>{m}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== COMPLAINTS TAB ===== */}
          {activeTab === 'complaints' && (
            <div>
              <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>My Complaints</h3>
                <Link to="/submit" style={{ textDecoration: 'none' }}>
                  <button className="btn btn-primary btn-sm">+ New Report</button>
                </Link>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
                {recentComplaints.map((c, i) => (
                  <div key={c.id} style={{ animation: `fadeInUp 0.4s ease ${i * 0.06}s both` }}>
                    <ComplaintCard c={c} onUp={() => {}} />
                  </div>
                ))}
              </div>
              {recentComplaints.length === 0 && (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div className="glass-card" style={{ padding: 40, maxWidth: 400, margin: '0 auto' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No Complaints Yet</h3>
                    <p style={{ color: 'var(--white-muted)', fontSize: 14, marginBottom: 20 }}>Start by reporting a civic issue in your area.</p>
                    <Link to="/submit" style={{ textDecoration: 'none' }}>
                      <button className="btn btn-primary">Report an Issue</button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== NOTIFICATIONS TAB ===== */}
          {activeTab === 'notifications' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>Notifications</h3>
                <button className="btn btn-ghost btn-sm"
                  onClick={() => setNotifications(prev => prev.map(n => ({ ...n, unread: false })))}>
                  Mark all read
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {notifications.map(n => (
                  <div key={n.id} className={`notif-item${n.unread ? ' unread' : ''}`}
                    onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, unread: false } : x))}>
                    <div style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{n.icon}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{n.title}</div>
                      {n.body && <div style={{ fontSize: 12, color: 'var(--white-muted)', lineHeight: 1.5 }}>{n.body}</div>}
                      <div style={{ fontSize: 11, color: 'var(--white-muted)', marginTop: 4 }}>{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===== PROFILE TAB ===== */}
          {activeTab === 'profile' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Left: Profile Card */}
              <div>
                <div className="glass-card" style={{ padding: 28, marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
                    <div style={{
                      width: 80, height: 80, borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--cyan), var(--cyan-dim))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--teal-deep)',
                    }}>{user.avatar || user.name?.slice(0, 2).toUpperCase()}</div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>{user.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--white-muted)', margin: '4px 0' }}>{user.email}</div>
                      <div className="rep-badge" style={{ marginTop: 8 }}>⭐ {user.reputation} Reputation · Civic Champion</div>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    {[
                      { label: 'Full Name', key: 'name', placeholder: 'Your name' },
                      { label: 'Phone', key: 'phone', placeholder: '+91 98765 43210' },
                    ].map(f => (
                      <div key={f.key}>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>{f.label}</label>
                        <input type="text" placeholder={f.placeholder} value={profileForm[f.key]}
                          onChange={e => setProfileForm(p => ({ ...p, [f.key]: e.target.value }))}
                          style={{ width: '100%', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', color: 'var(--white)', padding: '12px 16px', borderRadius: 10, fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none' }} />
                      </div>
                    ))}
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Area / Zone</label>
                      <select value={profileForm.area} onChange={e => setProfileForm(p => ({ ...p, area: e.target.value }))}
                        style={{ width: '100%', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', color: 'var(--white)', padding: '12px 16px', borderRadius: 10, fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none', WebkitAppearance: 'none' }}>
                        <option>Tamil Nadu</option><option>Karnataka</option><option>Maharashtra</option><option>Delhi</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Language</label>
                      <select value={profileForm.lang} onChange={e => setProfileForm(p => ({ ...p, lang: e.target.value }))}
                        style={{ width: '100%', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', color: 'var(--white)', padding: '12px 16px', borderRadius: 10, fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none', WebkitAppearance: 'none' }}>
                        <option>English</option><option>Tamil</option><option>Hindi</option>
                      </select>
                    </div>
                  </div>

                  <button className="btn btn-primary" style={{ marginTop: 20 }}>Save Profile</button>
                </div>
              </div>

              {/* Right: Achievements + Preferences */}
              <div>
                <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Achievements</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { icon: '🏆', title: 'Civic Champion',   sub: '800+ reputation points' },
                      { icon: '🔥', title: 'Streak Master',    sub: '30-day reporting streak' },
                      { icon: '👥', title: 'Community Voice',  sub: '300+ upvotes received' },
                    ].map(a => (
                      <div key={a.title} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, background: 'var(--teal-mid)', borderRadius: 8 }}>
                        <span style={{ fontSize: 22 }}>{a.icon}</span>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{a.title}</div>
                          <div style={{ fontSize: 11, color: 'var(--white-muted)' }}>{a.sub}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card" style={{ padding: 20 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Notification Preferences</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { label: 'Email notifications',  val: emailNotif,    set: setEmailNotif },
                      { label: 'SMS alerts',           val: smsNotif,      set: setSmsNotif },
                      { label: 'Community upvotes',    val: communityNotif,set: setCommunityNotif },
                    ].map(pref => (
                      <div key={pref.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', borderRadius: 10 }}>
                        <span style={{ fontSize: 13 }}>{pref.label}</span>
                        <label className="toggle">
                          <input type="checkbox" checked={pref.val} onChange={e => pref.set(e.target.checked)} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sign out */}
                <button
                  className="btn btn-outline"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
                  onClick={() => { localStorage.removeItem('authToken'); localStorage.removeItem('user'); navigate('/login') }}
                >
                  🚪 Sign Out
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .dashboard-grid { grid-template-columns: 1fr !important; }
          .metrics-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .profile-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
