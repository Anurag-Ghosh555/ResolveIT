import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { label: 'Browse Issues', path: '/browse' },
    { label: 'Live Map', path: '/map' },
    { label: 'Dashboard', path: '/dashboard' },
  ]

  return (
    <>
      <nav
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
          padding: scrolled ? '10px 0' : '16px 0',
          background: scrolled ? 'rgba(1,28,39,0.92)' : 'rgba(1,28,39,0.75)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: '1px solid var(--glass-border)',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
            {/* Logo */}
            <Link to="/" style={{ textDecoration: 'none' }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800,
                background: 'linear-gradient(135deg, var(--white) 0%, var(--cyan) 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                letterSpacing: '-0.5px', cursor: 'pointer',
              }}>
                Resolve<span style={{ WebkitTextFillColor: 'var(--cyan)' }}>IT</span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="nav-links-desktop">
              {navLinks.map(link => (
                <Link key={link.path} to={link.path} style={{ textDecoration: 'none' }}>
                  <button
                    className="btn-nav-link"
                    style={{
                      padding: '8px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500,
                      color: 'var(--white-dim)', cursor: 'pointer', transition: 'var(--transition)',
                      background: 'transparent', border: 'none', fontFamily: 'var(--font-body)',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--white)'; e.currentTarget.style.background = 'var(--cyan-pale)' }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--white-dim)'; e.currentTarget.style.background = 'transparent' }}
                  >
                    {link.label}
                  </button>
                </Link>
              ))}
            </div>

            {/* Nav Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Notification Bell */}
              <Link to="/dashboard?tab=notifications" style={{ textDecoration: 'none' }}>
                <div
                  style={{
                    position: 'relative', padding: 8, borderRadius: 10,
                    background: 'var(--glass)', border: '1px solid var(--glass-border)',
                    cursor: 'pointer', transition: 'var(--transition)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--cyan-pale)'; e.currentTarget.style.borderColor = 'var(--cyan)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--glass)'; e.currentTarget.style.borderColor = 'var(--glass-border)' }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--white-dim)' }}>
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                  </svg>
                  <span
                    style={{
                      position: 'absolute', top: -4, right: -4, width: 18, height: 18,
                      background: 'var(--priority-critical)', borderRadius: '50%',
                      fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: '2px solid var(--teal-deep)', color: 'white',
                    }}
                    className="notif-badge-pulse"
                  >3</span>
                </div>
              </Link>

              {/* Dashboard ghost btn */}
              <Link to="/dashboard" style={{ textDecoration: 'none' }}>
                <button className="btn btn-ghost" style={{ display: 'none' }}>Dashboard</button>
              </Link>

              {/* Report Issue CTA */}
              <Link to="/submit" style={{ textDecoration: 'none' }}>
                <button className="btn btn-primary">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  Report Issue
                </button>
              </Link>

              {/* Login link */}
              <Link to="/login" style={{ textDecoration: 'none' }}>
                <button className="btn btn-ghost btn-sm" style={{ padding: '8px 14px' }}>
                  Login
                </button>
              </Link>

              {/* Hamburger */}
              <button
                onClick={() => setMobileOpen(o => !o)}
                style={{
                  display: 'none', flexDirection: 'column', gap: 5,
                  padding: 8, cursor: 'pointer', border: 'none', background: 'transparent',
                }}
                className="hamburger-btn"
                aria-label="Menu"
              >
                <span style={{ width: 22, height: 2, background: 'var(--white)', borderRadius: 2, display: 'block' }}></span>
                <span style={{ width: 22, height: 2, background: 'var(--white)', borderRadius: 2, display: 'block' }}></span>
                <span style={{ width: 22, height: 2, background: 'var(--white)', borderRadius: 2, display: 'block' }}></span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div style={{
          position: 'fixed', top: 65, left: 0, right: 0,
          background: 'rgba(1,28,39,0.97)', backdropFilter: 'blur(24px)',
          padding: 16, borderBottom: '1px solid var(--glass-border)',
          zIndex: 999, display: 'flex', flexDirection: 'column', gap: 4,
        }}>
          {navLinks.map(link => (
            <Link key={link.path} to={link.path} style={{ textDecoration: 'none' }} onClick={() => setMobileOpen(false)}>
              <button style={{
                width: '100%', padding: '12px 16px', borderRadius: 10,
                background: 'transparent', border: 'none', color: 'var(--white-dim)',
                fontSize: 14, fontWeight: 500, fontFamily: 'var(--font-body)',
                cursor: 'pointer', textAlign: 'left',
              }}>
                {link.label}
              </button>
            </Link>
          ))}
          <Link to="/submit" style={{ textDecoration: 'none', marginTop: 8 }} onClick={() => setMobileOpen(false)}>
            <button className="btn btn-primary" style={{ width: '100%' }}>+ Report Issue</button>
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .hamburger-btn { display: flex !important; }
        }
      `}</style>
    </>
  )
}
