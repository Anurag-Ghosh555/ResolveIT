import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import ComplaintForm from './pages/ComplaintForm'
import Authentication from './pages/Authentication'
import ComplaintMap from './pages/ComplaintMap'
import Navbar from "./components/Navbar"
import ComplaintsList from "./components/ComplaintsList"
import { useState } from "react"
import './App.css'

// Browse Complaints page — inline filter bar
function BrowseComplaints() {
  const [search, setSearch] = useState('')
  const [areaFilter, setAreaFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [filter, setFilter] = useState({})

  const applyFilters = () => {
    setFilter({ search, area: areaFilter, type: typeFilter, status: statusFilter })
  }

  const resetFilters = () => {
    setSearch(''); setAreaFilter(''); setTypeFilter(''); setStatusFilter('')
    setFilter({})
  }

  const selectStyle = {
    background: 'var(--teal-mid)', border: '1px solid var(--glass-border)', color: 'var(--white)',
    padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer',
    fontFamily: 'var(--font-body)', outline: 'none', transition: 'var(--transition)',
    WebkitAppearance: 'none',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--teal-deep)', position: 'relative' }}>
      <div className="bg-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
      </div>
      <div className="bg-grid"></div>

      <div style={{ position: 'relative', zIndex: 1, paddingTop: 80 }}>
        <Navbar />

        <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <div className="section-label">Community Issues</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <h1 className="section-title" style={{ fontSize: 'clamp(24px,4vw,40px)' }}>
                Browse <span className="gradient-text">Active Issues</span>
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--white-muted)' }}>
                <span className="dot dot-cyan dot-pulse"></span>
                <span>Live issues from your city</span>
              </div>
            </div>
          </div>

          {/* Filters Bar */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
            padding: '16px 20px', borderRadius: 'var(--radius)', background: 'var(--glass)',
            border: '1px solid var(--glass-border)', backdropFilter: 'blur(20px)',
            marginBottom: 24,
          }}>
            {/* Search */}
            <input
              type="text"
              placeholder="🔍  Search issues, areas, departments…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyFilters()}
              style={{
                flex: 1, minWidth: 200,
                background: 'var(--teal-mid)', border: '1px solid var(--glass-border)',
                color: 'var(--white)', padding: '8px 14px', borderRadius: 8, fontSize: 13,
                fontFamily: 'var(--font-body)', outline: 'none', transition: 'var(--transition)',
              }}
            />

            <select value={areaFilter} onChange={e => setAreaFilter(e.target.value)} style={selectStyle}>
              <option value="">All Areas</option>
              <option>Downtown</option><option>North Zone</option><option>South Zone</option>
              <option>East District</option><option>West District</option><option>Central</option>
            </select>

            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={selectStyle}>
              <option value="">All Types</option>
              <option>Roads</option><option>Water</option><option>Electricity</option>
              <option>Sanitation</option><option>Parks</option><option>Street Lights</option><option>Drainage</option>
            </select>

            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={selectStyle}>
              <option value="">All Status</option>
              <option>Pending</option><option>In Progress</option><option>Resolved</option>
            </select>

            <button className="btn btn-primary btn-sm" onClick={applyFilters}>Apply</button>
            <button className="btn btn-outline btn-sm" onClick={resetFilters}>Clear</button>
          </div>

          {/* Issues Grid */}
          <ComplaintsList filter={filter} />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/browse" element={<BrowseComplaints />} />
        <Route path="/submit" element={<ComplaintForm />} />
        <Route path="/map" element={<ComplaintMap />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<Authentication />} />
      </Routes>
    </Router>
  )
}
