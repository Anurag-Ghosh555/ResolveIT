import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const FEATURES = [
  { icon: '🤖', title: 'AI-Driven Categorization', desc: 'Our AI automatically classifies issues, detects duplicates, estimates priority, and routes complaints to the right department instantly.' },
  { icon: '🗳️', title: 'Community Upvoting', desc: 'Amplify critical issues with community support. Highly upvoted problems get escalated and resolved faster through democratic prioritization.' },
  { icon: '📡', title: 'Real-Time Tracking', desc: 'Track every complaint from submission to resolution with live status updates, department notifications, and progress indicators.' },
  { icon: '🕵️', title: 'Anonymous Reporting', desc: 'Report sensitive issues safely with our anonymous mode. Privacy-first architecture ensures your identity stays protected when you need it.' },
  { icon: '🗺️', title: 'Live City Map', desc: 'Visualize issues across the city on an interactive map. Color-coded markers show status at a glance with detailed hover tooltips.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Personal dashboards track your submissions, reputation score, notifications, and community impact with beautiful visualizations.' },
]

const STATS = [
  { target: 142850, label: 'Issues Resolved', suffix: '' },
  { target: 89230, label: 'Active Users', suffix: '' },
  { value: '4.2h', label: 'Avg Response Time' },
  { value: '94%', label: 'Resolution Rate' },
]

function useCountUp(target, duration = 2000, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start || !target) return
    const startTime = performance.now()
    const update = (now) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(ease * target))
      if (progress < 1) requestAnimationFrame(update)
    }
    requestAnimationFrame(update)
  }, [start, target, duration])
  return count
}

function StatItem({ stat, animate }) {
  const count = useCountUp(stat.target, 2000, animate)
  if (stat.value) {
    return (
      <div style={{ padding: '28px 24px', background: 'var(--glass)', textAlign: 'center', backdropFilter: 'blur(20px)', transition: 'var(--transition)', cursor: 'default' }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.08)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--glass)'}
      >
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, color: 'var(--cyan)', lineHeight: 1, marginBottom: 6 }}>{stat.value}</div>
        <div style={{ fontSize: 13, color: 'var(--white-muted)' }}>{stat.label}</div>
      </div>
    )
  }
  return (
    <div style={{ padding: '28px 24px', background: 'var(--glass)', textAlign: 'center', backdropFilter: 'blur(20px)', transition: 'var(--transition)', cursor: 'default' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.08)'}
      onMouseLeave={e => e.currentTarget.style.background = 'var(--glass)'}
    >
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, color: 'var(--cyan)', lineHeight: 1, marginBottom: 6 }}>
        {animate ? count.toLocaleString() : '0'}
      </div>
      <div style={{ fontSize: 13, color: 'var(--white-muted)' }}>{stat.label}</div>
    </div>
  )
}

export default function LandingPage() {
  const [featureIdx, setFeatureIdx] = useState(0)
  const [statsVisible, setStatsVisible] = useState(false)
  const statsRef = useRef(null)

  // Auto-scroll features
  useEffect(() => {
    const timer = setInterval(() => setFeatureIdx(i => (i + 1) % FEATURES.length), 4000)
    return () => clearInterval(timer)
  }, [])

  // Intersection observer for count-up
  useEffect(() => {
    const el = statsRef.current
    if (!el) return
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { setStatsVisible(true); obs.disconnect() }
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--teal-deep)', position: 'relative' }}>
      {/* BG Effects */}
      <div className="bg-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      <div className="bg-grid"></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <Navbar />

        {/* ===== HERO ===== */}
        <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '120px 0 80px', position: 'relative' }}>
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: 820, margin: '0 auto' }}>
              {/* Eyebrow */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                background: 'var(--glass)', border: '1px solid var(--glass-border)',
                borderRadius: 30, padding: '8px 18px', marginBottom: 32,
                fontSize: 13, color: 'var(--cyan)', fontWeight: 500,
                animation: 'fadeInDown 0.6s ease both',
              }}>
                <span className="dot dot-cyan dot-pulse"></span>
                AI-Powered Civic Engagement Platform
              </div>

              {/* Title */}
              <h1 style={{
                fontFamily: 'var(--font-display)', fontSize: 'clamp(44px, 8vw, 82px)',
                fontWeight: 800, lineHeight: 1.05, letterSpacing: '-2px', marginBottom: 24,
                animation: 'fadeInUp 0.7s ease 0.1s both',
              }}>
                Your City,<br />
                <span className="gradient-text">Resolved.</span>
              </h1>

              {/* Sub */}
              <p style={{
                fontSize: 'clamp(16px, 2vw, 20px)', color: 'var(--white-dim)', lineHeight: 1.7,
                maxWidth: 580, margin: '0 auto 40px',
                animation: 'fadeInUp 0.7s ease 0.2s both',
              }}>
                Report civic issues, track resolutions in real-time, and engage your community. ResolveIT uses AI to route complaints faster and smarter than ever.
              </p>

              {/* Actions */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap',
                animation: 'fadeInUp 0.7s ease 0.3s both',
              }}>
                <Link to="/submit" style={{ textDecoration: 'none' }}>
                  <button className="btn btn-primary btn-lg">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Report an Issue
                  </button>
                </Link>
                <Link to="/browse" style={{ textDecoration: 'none' }}>
                  <button className="btn btn-outline btn-lg">Browse Active Issues</button>
                </Link>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 30,
                  background: 'rgba(6,214,160,0.12)', border: '1px solid rgba(6,214,160,0.25)',
                  fontSize: 13, color: 'var(--status-resolved)', fontWeight: 500,
                }}>
                  <span className="dot dot-green dot-pulse"></span>
                  2,341 issues resolved today
                </div>
              </div>
            </div>

            {/* Stats Strip */}
            <div ref={statsRef} style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 1, background: 'var(--glass-border)',
              border: '1px solid var(--glass-border)', borderRadius: 'var(--radius)',
              overflow: 'hidden', marginTop: 80,
              animation: 'fadeInUp 0.8s ease 0.4s both',
            }}>
              {STATS.map((stat, i) => <StatItem key={i} stat={stat} animate={statsVisible} />)}
            </div>
          </div>
        </section>

        {/* ===== FEATURES ===== */}
        <section style={{ padding: '100px 0', borderTop: '1px solid var(--glass-border)' }}>
          <div className="container">
            <div className="section-label">Platform Features</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 48 }}>
              <h2 className="section-title">Everything you need to<br /><span className="gradient-text">fix your city</span></h2>
              <Link to="/submit" style={{ textDecoration: 'none' }}>
                <button className="btn btn-ghost">Get Started →</button>
              </Link>
            </div>

            {/* Feature Cards */}
            <div style={{ display: 'flex', gap: 24, overflowX: 'auto', paddingBottom: 8 }}>
              {FEATURES.map((f, i) => (
                <div
                  key={i}
                  onClick={() => setFeatureIdx(i)}
                  style={{
                    flex: '0 0 300px', padding: 32, borderRadius: 'var(--radius)',
                    background: featureIdx === i ? 'rgba(0,212,255,0.08)' : 'var(--glass)',
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${featureIdx === i ? 'var(--cyan)' : 'var(--glass-border)'}`,
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer',
                    transform: featureIdx === i ? 'translateY(-6px)' : 'none',
                    boxShadow: featureIdx === i ? 'var(--shadow-glow)' : 'none',
                  }}
                >
                  <div style={{
                    width: 52, height: 52, borderRadius: 14, marginBottom: 20,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                    background: 'linear-gradient(135deg, var(--cyan-pale), rgba(0,212,255,0.05))',
                    border: '1px solid var(--glass-border)',
                  }}>{f.icon}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, marginBottom: 10 }}>{f.title}</div>
                  <div style={{ fontSize: 14, color: 'var(--white-muted)', lineHeight: 1.6 }}>{f.desc}</div>
                </div>
              ))}
            </div>

            {/* Dots */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 32 }}>
              {FEATURES.map((_, i) => (
                <div
                  key={i}
                  onClick={() => setFeatureIdx(i)}
                  style={{
                    width: featureIdx === i ? 24 : 8, height: 8,
                    borderRadius: featureIdx === i ? 4 : '50%',
                    background: featureIdx === i ? 'var(--cyan)' : 'var(--glass-border)',
                    cursor: 'pointer', transition: 'var(--transition)',
                  }}
                ></div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section style={{ padding: '80px 0', borderTop: '1px solid var(--glass-border)' }}>
          <div className="container">
            <div className="section-label">How It Works</div>
            <h2 className="section-title" style={{ marginBottom: 48 }}>Three steps to<br /><span className="gradient-text">resolution</span></h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              {[
                { num: '01', title: 'Report', desc: 'Submit your issue with photos, location, and details. AI instantly categorizes and routes it.', bg: 'var(--cyan-pale)', border: 'var(--glass-border)', color: 'var(--cyan)' },
                { num: '02', title: 'Track', desc: 'Follow real-time updates as your complaint moves through departments. Get notified at every step.', bg: 'rgba(6,214,160,0.1)', border: 'rgba(6,214,160,0.25)', color: 'var(--status-resolved)' },
                { num: '03', title: 'Resolved', desc: 'Rate the resolution, earn reputation points, and contribute to a smarter civic ecosystem.', bg: 'rgba(255,154,60,0.1)', border: 'rgba(255,154,60,0.25)', color: 'var(--priority-high)' },
              ].map((step, i) => (
                <div key={i} className="glass-card" style={{ padding: 32, textAlign: 'center' }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%',
                    background: step.bg, border: `1px solid ${step.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 20px', fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: step.color,
                  }}>{step.num}</div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{step.title}</h3>
                  <p style={{ fontSize: 14, color: 'var(--white-muted)', lineHeight: 1.6 }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CTA ===== */}
        <section style={{ padding: '100px 0', textAlign: 'center', borderTop: '1px solid var(--glass-border)' }}>
          <div className="container">
            <div style={{ maxWidth: 600, margin: '0 auto' }}>
              <h2 className="section-title" style={{ marginBottom: 20 }}>Ready to make<br /><span className="gradient-text">your voice heard?</span></h2>
              <p style={{ fontSize: 16, color: 'var(--white-muted)', marginBottom: 36, lineHeight: 1.7 }}>
                Join 89,000+ citizens already using ResolveIT to build a smarter, more responsive city.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                <Link to="/submit" style={{ textDecoration: 'none' }}>
                  <button className="btn btn-primary btn-lg">Start Reporting</button>
                </Link>
                <Link to="/map" style={{ textDecoration: 'none' }}>
                  <button className="btn btn-outline btn-lg">View Live Map</button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ padding: '32px 0', borderTop: '1px solid var(--glass-border)', textAlign: 'center' }}>
          <div className="container">
            <p style={{ fontSize: 13, color: 'var(--white-muted)' }}>© 2025 ResolveIT — Smart India Hackathon 2025</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
