import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'

export default function Authentication() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'citizen',
    agreeToTerms: false
  })

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      if (isLogin) {
        const response = await authAPI.login({
          email: formData.email,
          password: formData.password
        })
        const { token, user } = response.data.data
        localStorage.setItem('authToken', token)
        localStorage.setItem('user', JSON.stringify(user))
        navigate('/dashboard')
      } else {
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match')
        }
        if (!formData.agreeToTerms) {
          throw new Error('You must agree to the Terms of Service and Privacy Policy')
        }
        const response = await authAPI.register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.userType
        })
        const { token, user } = response.data.data
        localStorage.setItem('authToken', token)
        localStorage.setItem('user', JSON.stringify(user))
        navigate('/dashboard')
      }
    } catch (err) {
      console.error('Auth error:', err)
      setError(err.response?.data?.message || err.message || 'Authentication failed')
    } finally {
      setIsLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)',
    color: 'var(--white)', padding: '12px 16px', borderRadius: 10,
    fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none',
    transition: 'var(--transition)',
  }

  const labelStyle = {
    fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block',
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, background: 'var(--teal-deep)', position: 'relative', overflow: 'hidden',
    }}>
      {/* BG Effects */}
      <div className="bg-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      <div className="bg-grid"></div>

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 460 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800,
            background: 'linear-gradient(135deg, var(--white) 0%, var(--cyan) 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            marginBottom: 8,
          }}>
            Resolve<span style={{ WebkitTextFillColor: 'var(--cyan)' }}>IT</span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--white-muted)' }}>
            {isLogin ? 'Sign in to your account' : 'Create a new account'}
          </p>
        </div>

        {/* Card */}
        <div className="glass-card" style={{ padding: 32 }}>
          {/* Toggle */}
          <div style={{
            display: 'flex', background: 'var(--teal-mid)', borderRadius: 10,
            padding: 4, marginBottom: 28, border: '1px solid var(--glass-border)',
          }}>
            {['Sign In', 'Sign Up'].map((label, i) => {
              const active = (i === 0) === isLogin
              return (
                <button
                  key={label}
                  onClick={() => { setIsLogin(i === 0); setError('') }}
                  style={{
                    flex: 1, padding: '9px 0', borderRadius: 8, border: 'none',
                    fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 600,
                    cursor: 'pointer', transition: 'var(--transition)',
                    background: active ? 'linear-gradient(135deg, var(--cyan), var(--cyan-dim))' : 'transparent',
                    color: active ? 'var(--teal-deep)' : 'var(--white-muted)',
                  }}
                >{label}</button>
              )
            })}
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '12px 16px', borderRadius: 10, marginBottom: 20,
              background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)',
              color: 'var(--priority-critical)', fontSize: 13,
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name (signup only) */}
            {!isLogin && (
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Anurag Ghosh"
                  value={formData.name}
                  onChange={e => handleInputChange('name', e.target.value)}
                  required={!isLogin}
                  style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none' }}
                />
              </div>
            )}

            {/* Email */}
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Email Address *</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={e => handleInputChange('email', e.target.value)}
                required
                style={inputStyle}
                onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)' }}
                onBlur={e => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Password *</label>
              <input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={e => handleInputChange('password', e.target.value)}
                required
                style={inputStyle}
                onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)' }}
                onBlur={e => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            {/* Confirm Password (signup only) */}
            {!isLogin && (
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Confirm Password *</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={e => handleInputChange('confirmPassword', e.target.value)}
                  required={!isLogin}
                  style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none' }}
                />
              </div>
            )}

            {/* User Type (signup only) */}
            {!isLogin && (
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Account Type</label>
                <select
                  value={formData.userType}
                  onChange={e => handleInputChange('userType', e.target.value)}
                  style={{ ...inputStyle, WebkitAppearance: 'none', cursor: 'pointer' }}
                  onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none' }}
                >
                  <option value="citizen">Citizen</option>
                  <option value="official">Government Official</option>
                  <option value="ngo">NGO / Organization</option>
                </select>
              </div>
            )}

            {/* Forgot password */}
            {isLogin && (
              <div style={{ textAlign: 'right', marginBottom: 16 }}>
                <button type="button" style={{ background: 'none', border: 'none', color: 'var(--cyan)', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
                  Forgot password?
                </button>
              </div>
            )}

            {/* Terms (signup only) */}
            {!isLogin && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 20 }}>
                <input
                  type="checkbox"
                  id="agree-terms"
                  checked={formData.agreeToTerms}
                  onChange={e => handleInputChange('agreeToTerms', e.target.checked)}
                  style={{ marginTop: 2, accentColor: 'var(--cyan)', cursor: 'pointer' }}
                />
                <label htmlFor="agree-terms" style={{ fontSize: 13, color: 'var(--white-muted)', cursor: 'pointer', lineHeight: 1.5 }}>
                  I agree to the <span style={{ color: 'var(--cyan)' }}>Terms of Service</span> and <span style={{ color: 'var(--cyan)' }}>Privacy Policy</span>
                </label>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 15, opacity: isLoading ? 0.7 : 1 }}
            >
              {isLoading ? (
                <>
                  <div className="spinner" style={{ width: 18, height: 18 }}></div>
                  {isLogin ? 'Signing in…' : 'Creating account…'}
                </>
              ) : (
                isLogin ? '🔐 Sign In' : '🚀 Create Account'
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--glass-border)' }}></div>
            <span style={{ fontSize: 12, color: 'var(--white-muted)' }}>or continue with</span>
            <div style={{ flex: 1, height: 1, background: 'var(--glass-border)' }}></div>
          </div>

          {/* Social Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            {[
              { label: 'Google', icon: 'G' },
              { label: 'GitHub', icon: '⌥' },
            ].map(btn => (
              <button
                key={btn.label}
                type="button"
                className="btn btn-ghost"
                style={{ flex: 1, justifyContent: 'center', gap: 8, fontSize: 13 }}
              >
                <span style={{ fontSize: 14, fontWeight: 800 }}>{btn.icon}</span>
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Footer link */}
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--white-muted)' }}>
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            onClick={() => { setIsLogin(!isLogin); setError('') }}
            style={{ background: 'none', border: 'none', color: 'var(--cyan)', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 13 }}
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  )
}
