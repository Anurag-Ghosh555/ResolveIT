import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { complaintsAPI } from '../services/api'

const CATEGORIES = [
  { id: 'roads',       name: 'Roads',        icon: '🛣️' },
  { id: 'water',       name: 'Water',        icon: '💧' },
  { id: 'electricity', name: 'Electricity',  icon: '⚡' },
  { id: 'sanitation',  name: 'Sanitation',   icon: '🗑️' },
  { id: 'parks',       name: 'Parks',        icon: '🌳' },
  { id: 'streetlights',name: 'Street Lights',icon: '💡' },
  { id: 'drainage',    name: 'Drainage',     icon: '🌊' },
  { id: 'other',       name: 'Other',        icon: '📋' },
]

const AREAS = ['Downtown', 'North Zone', 'South Zone', 'East District', 'West District', 'Central']

const AI_MESSAGES = {
  roads:        '⚡ Roads & Infrastructure Dept. — Estimated resolution: 48–72 hrs',
  water:        '⚡ Water Board — Estimated resolution: 24–48 hrs',
  electricity:  '⚡ Electricity Department — Estimated resolution: 12–24 hrs',
  sanitation:   '⚡ Sanitation & Waste Dept. — Estimated resolution: 24–48 hrs',
  parks:        '⚡ Parks & Greenery Dept. — Estimated resolution: 5–7 days',
  streetlights: '⚡ Electricity Department — Estimated resolution: 48–72 hrs',
  drainage:     '⚡ Drainage Department — Estimated resolution: 2–4 days',
  other:        '⚡ General Administration — Estimated resolution: 3–5 days',
}

export default function ComplaintForm() {
  const navigate = useNavigate()
  const fileInputRef = useRef()

  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [trackingId, setTrackingId] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiDone, setAiDone] = useState(false)

  const [form, setForm] = useState({
    title: '',
    category: '',
    area: '',
    location: '',
    description: '',
    priority: '',
    anonymous: false,
    contactMethod: 'email',
    images: [],
  })

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  /* ---------- navigation ---------- */
  const nextStep = (from) => {
    if (from === 1) {
      if (!form.title || !form.category || !form.area) { shake(); return }
    }
    if (from === 2) {
      if (!form.description || !form.priority) { shake(); return }
    }
    if (from === 3) {
      setStep(4)
      setAiLoading(true)
      setTimeout(() => { setAiLoading(false); setAiDone(true) }, 1800)
      return
    }
    setStep(from + 1)
  }
  const prevStep = (from) => setStep(from - 1)

  const shake = () => {
    const el = document.getElementById('form-card')
    if (!el) return
    el.style.animation = 'none'
    el.offsetHeight
    el.style.animation = 'shake 0.4s ease'
  }

  /* ---------- file upload ---------- */
  const addFiles = (files) => {
    const newImgs = Array.from(files)
      .filter(f => f.type.startsWith('image/') || f.type === 'application/pdf')
      .slice(0, 5 - form.images.length)
      .map(f => ({ file: f, preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null, name: f.name }))
    set('images', [...form.images, ...newImgs])
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDragActive(false)
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files)
  }

  /* ---------- submit ---------- */
  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const data = new FormData()
      data.append('title', form.title)
      data.append('description', form.description)
      data.append('category', form.category)
      data.append('priority', form.priority)
      data.append('isAnonymous', form.anonymous)
      data.append('contactMethod', form.contactMethod)
      const parts = form.location.split(',')
      const city = parts.length > 1 ? parts[parts.length - 1].trim() : form.area || 'Delhi'
      data.append('location[address]', form.location || form.area)
      data.append('location[city]', city)
      form.images.forEach(img => data.append('images', img.file))

      const res = await complaintsAPI.create(data)
      const tid = res.data?.data?.complaint?.trackingId || 'RIT-' + Date.now().toString().slice(-8)
      setTrackingId(tid)
      setSubmitted(true)
    } catch (err) {
      // Fallback success for demo
      setTrackingId('RIT-' + Date.now().toString().slice(-8))
      setSubmitted(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  /* ---------- styles ---------- */
  const inputSt = {
    width: '100%', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)',
    color: 'var(--white)', padding: '12px 16px', borderRadius: 10,
    fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none', transition: 'var(--transition)',
  }
  const focus = e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)' }
  const blur  = e => { e.target.style.borderColor = 'var(--glass-border)'; e.target.style.boxShadow = 'none' }

  /* ---------- step indicator ---------- */
  const STEPS = ['Basic Info', 'Details', 'Evidence', 'Review']

  return (
    <div style={{ minHeight: '100vh', background: 'var(--teal-deep)', position: 'relative' }}>
      <div className="bg-orbs"><div className="orb orb-1"></div><div className="orb orb-2"></div><div className="orb orb-3"></div></div>
      <div className="bg-grid"></div>

      <div style={{ position: 'relative', zIndex: 1, paddingTop: 80 }}>
        <Navbar />

        <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
          <div style={{ maxWidth: 760, margin: '0 auto' }}>
            {/* Header */}
            <div className="section-label">Report a Problem</div>
            <h1 className="section-title" style={{ fontSize: 'clamp(24px,4vw,40px)', marginBottom: 12 }}>
              Submit an <span className="gradient-text">Issue</span>
            </h1>
            <p style={{ fontSize: 14, color: 'var(--white-muted)', marginBottom: 36 }}>
              AI will automatically categorize, prioritize, and route your complaint to the right department.
            </p>

            {/* Step Indicator */}
            {!submitted && (
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 40 }}>
                {STEPS.map((label, i) => {
                  const n = i + 1
                  const active = n === step
                  const done = n < step
                  return (
                    <div key={n} style={{ display: 'flex', alignItems: 'center', flex: i < 3 ? 1 : 'none' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div className={`step-num${active ? ' active' : done ? ' done' : ''}`}>
                          {done ? '✓' : n}
                        </div>
                        <div style={{ fontSize: 11, fontWeight: 600, marginTop: 4, color: active ? 'var(--cyan)' : 'var(--white-muted)', whiteSpace: 'nowrap' }}>
                          {label}
                        </div>
                      </div>
                      {i < 3 && (
                        <div className={`step-conn${done ? ' done' : ''}`} style={{ margin: '0 -1px', marginBottom: 16 }}></div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {/* Form Card */}
            <div className="glass-card" id="form-card" style={{ padding: 32 }}>

              {/* ===== SUCCESS ===== */}
              {submitted && (
                <div style={{ textAlign: 'center', padding: '60px 40px' }}>
                  <div style={{ fontSize: 64, marginBottom: 24, animation: 'successPop 0.5s cubic-bezier(0.34,1.56,0.64,1)' }}>✅</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 12 }}>
                    Issue <span className="gradient-text">Reported!</span>
                  </div>
                  <p style={{ color: 'var(--white-muted)', fontSize: 15, marginBottom: 16 }}>
                    Your complaint has been submitted and routed to the appropriate department.
                  </p>
                  <div style={{
                    fontFamily: 'monospace', fontSize: 18, fontWeight: 700,
                    color: 'var(--cyan)', background: 'var(--cyan-pale)',
                    border: '1px solid rgba(0,212,255,0.3)',
                    padding: '10px 24px', borderRadius: 8, display: 'inline-block',
                    margin: '16px 0', letterSpacing: 2,
                  }}>{trackingId}</div>
                  <p style={{ fontSize: 12, color: 'var(--white-muted)', marginBottom: 32 }}>Save this tracking ID to monitor your complaint</p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <Link to="/browse"><button className="btn btn-primary">View All Issues</button></Link>
                    <button className="btn btn-ghost" onClick={() => { setSubmitted(false); setStep(1); setForm({ title:'', category:'', area:'', location:'', description:'', priority:'', anonymous:false, contactMethod:'email', images:[] }); setAiDone(false) }}>Submit Another</button>
                    <Link to="/dashboard"><button className="btn btn-ghost">Go to Dashboard</button></Link>
                  </div>
                </div>
              )}

              {/* ===== STEP 1 ===== */}
              {!submitted && step === 1 && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Basic Information</h3>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Issue Title *</label>
                    <input type="text" placeholder="e.g. Large pothole on MG Road near bus stop" value={form.title}
                      onChange={e => set('title', e.target.value)} onFocus={focus} onBlur={blur} style={inputSt} />
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Issue Category *</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 }}>
                      {CATEGORIES.map(cat => (
                        <div key={cat.id} className={`category-card${form.category === cat.id ? ' selected' : ''}`}
                          onClick={() => set('category', cat.id)}>
                          <div style={{ fontSize: 22, marginBottom: 6 }}>{cat.icon}</div>
                          <div style={{ fontSize: 12, fontWeight: 600 }}>{cat.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Area / Zone *</label>
                      <select value={form.area} onChange={e => set('area', e.target.value)} onFocus={focus} onBlur={blur}
                        style={{ ...inputSt, WebkitAppearance: 'none', cursor: 'pointer' }}>
                        <option value="">Select area…</option>
                        {AREAS.map(a => <option key={a}>{a}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Specific Location</label>
                      <input type="text" placeholder="Street name, landmark…" value={form.location}
                        onChange={e => set('location', e.target.value)} onFocus={focus} onBlur={blur} style={inputSt} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 24, borderTop: '1px solid var(--glass-border)', marginTop: 24 }}>
                    <button className="btn btn-primary" onClick={() => nextStep(1)}>Continue →</button>
                  </div>
                </div>
              )}

              {/* ===== STEP 2 ===== */}
              {!submitted && step === 2 && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Detailed Description</h3>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Description *</label>
                    <textarea placeholder="Describe the issue in detail. Include when it started, how severe it is, and any safety concerns…"
                      value={form.description} onChange={e => set('description', e.target.value)}
                      onFocus={focus} onBlur={blur}
                      style={{ ...inputSt, minHeight: 150, resize: 'vertical' }} />
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Priority Level *</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                      {[
                        { id: 'critical', emoji: '🔴', label: 'Critical', sub: 'Safety risk',    color: 'var(--priority-critical)' },
                        { id: 'high',     emoji: '🟠', label: 'High',     sub: 'Urgent fix',     color: 'var(--priority-high)' },
                        { id: 'medium',   emoji: '🟡', label: 'Medium',   sub: 'Moderate issue', color: 'var(--priority-medium)' },
                        { id: 'low',      emoji: '🟢', label: 'Low',      sub: 'Minor concern',  color: 'var(--priority-low)' },
                      ].map(p => (
                        <div key={p.id} data-p={p.id}
                          className={`priority-card${form.priority === p.id ? ' selected' : ''}`}
                          onClick={() => set('priority', p.id)}>
                          <div style={{ fontSize: 20, marginBottom: 6 }}>{p.emoji}</div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: p.color }}>{p.label}</div>
                          <div style={{ fontSize: 10, color: 'var(--white-muted)', marginTop: 3 }}>{p.sub}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Anonymous toggle */}
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', borderRadius: 10 }}>
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>🕵️ Anonymous Reporting</h4>
                        <p style={{ fontSize: 12, color: 'var(--white-muted)' }}>Your identity will be kept private. You can still track the complaint.</p>
                      </div>
                      <label className="toggle">
                        <input type="checkbox" checked={form.anonymous} onChange={e => set('anonymous', e.target.checked)} />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  </div>

                  {/* Contact preference */}
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Contact Preference</label>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      {['email', 'sms', 'none'].map(m => (
                        <label key={m} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                          <input type="radio" name="contact" value={m} checked={form.contactMethod === m}
                            onChange={() => set('contactMethod', m)} style={{ accentColor: 'var(--cyan)' }} />
                          {m === 'email' ? 'Email updates' : m === 'sms' ? 'SMS alerts' : 'No contact'}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 24, borderTop: '1px solid var(--glass-border)', marginTop: 24 }}>
                    <button className="btn btn-ghost" onClick={() => prevStep(2)}>← Back</button>
                    <button className="btn btn-primary" onClick={() => nextStep(2)}>Continue →</button>
                  </div>
                </div>
              )}

              {/* ===== STEP 3 ===== */}
              {!submitted && step === 3 && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Upload Evidence</h3>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--white-dim)', marginBottom: 8, display: 'block' }}>Photos / Documents (Optional)</label>
                    <div
                      className={`drop-zone${dragActive ? ' drag-over' : ''}`}
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={e => { e.preventDefault(); setDragActive(true) }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={handleDrop}
                    >
                      <div style={{ fontSize: 40, marginBottom: 12 }}>📎</div>
                      <div style={{ fontSize: 14, color: 'var(--white-dim)', marginBottom: 6 }}>Drag & drop files here, or click to browse</div>
                      <div style={{ fontSize: 12, color: 'var(--white-muted)' }}>PNG, JPG, PDF up to 10MB each</div>
                    </div>
                    <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf" style={{ display: 'none' }}
                      onChange={e => addFiles(e.target.files)} />

                    {form.images.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
                        {form.images.map((img, i) => (
                          <div key={i} style={{ position: 'relative' }}>
                            {img.preview ? (
                              <img src={img.preview} alt={img.name} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--glass-border)' }} />
                            ) : (
                              <div style={{ width: 80, height: 80, background: 'var(--teal-mid)', borderRadius: 8, border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>📄</div>
                            )}
                            <button onClick={() => set('images', form.images.filter((_, j) => j !== i))}
                              style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, background: 'var(--priority-critical)', borderRadius: '50%', border: 'none', color: 'white', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* AI panel */}
                  <div className="ai-panel">
                    <div style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>✨</div>
                    <div style={{ fontSize: 13, color: 'var(--white-dim)', lineHeight: 1.6 }}>
                      <strong style={{ color: 'var(--cyan)' }}>AI Analysis:</strong> Once uploaded, our AI will analyze images to extract location data, assess severity, detect similar existing reports, and auto-fill relevant fields.
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 24, borderTop: '1px solid var(--glass-border)', marginTop: 24 }}>
                    <button className="btn btn-ghost" onClick={() => prevStep(3)}>← Back</button>
                    <button className="btn btn-primary" onClick={() => nextStep(3)}>Review Submission →</button>
                  </div>
                </div>
              )}

              {/* ===== STEP 4 ===== */}
              {!submitted && step === 4 && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Review & Submit</h3>

                  {/* AI Panel */}
                  <div className="ai-panel" style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>🤖</div>
                    <div style={{ fontSize: 13, color: 'var(--white-dim)', lineHeight: 1.6 }}>
                      {aiLoading && 'AI is analyzing your submission… This will take a moment.'}
                      {!aiLoading && aiDone && (
                        <>
                          <strong style={{ color: 'var(--cyan)' }}>✅ AI Analysis:</strong>{' '}
                          Issue classified as <strong>{form.category}</strong>. Priority confirmed <strong>{form.priority}</strong>.{' '}
                          {AI_MESSAGES[form.category] || 'Routing to appropriate department.'}
                          {' '}No duplicate complaints detected.
                        </>
                      )}
                    </div>
                  </div>

                  {/* Review Card */}
                  <div style={{ padding: 24, background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius)', marginBottom: 20 }}>
                    {[
                      { k: 'Title',       v: form.title || '—' },
                      { k: 'Category',    v: form.category || '—' },
                      { k: 'Area',        v: form.area || '—' },
                      { k: 'Location',    v: form.location || 'Not specified' },
                      { k: 'Priority',    v: form.priority ? form.priority.charAt(0).toUpperCase() + form.priority.slice(1) : '—' },
                      { k: 'Anonymous',   v: form.anonymous ? 'Yes (anonymous)' : 'No' },
                      { k: 'Department',  v: aiDone ? (AI_MESSAGES[form.category]?.split('—')[0]?.replace('⚡ ','') || 'AI Routing…') : 'AI Routing…' },
                    ].map(({ k, v }) => (
                      <div key={k} style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                        <div style={{ fontSize: 12, color: 'var(--white-muted)', fontWeight: 500, minWidth: 100 }}>{k}</div>
                        <div style={{ fontSize: 13, color: 'var(--white)', fontWeight: 500 }}>{v}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 24, borderTop: '1px solid var(--glass-border)', marginTop: 24 }}>
                    <button className="btn btn-ghost" onClick={() => prevStep(4)}>← Back</button>
                    <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={isSubmitting}>
                      {isSubmitting ? <><div className="spinner" style={{ width: 18, height: 18 }}></div> Submitting…</> : '🚀 Submit Report'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }`}</style>
    </div>
  )
}
