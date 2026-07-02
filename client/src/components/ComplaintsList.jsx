import { useEffect, useRef, useState } from "react"
import ComplaintCard from "./ComplaintCard"
import { complaintsAPI } from "../services/api"

const MOCK_COMPLAINTS = [
  { id: 'RIT-001', title: 'Large pothole on MG Road', body: 'Deep pothole near the main bus stop causing accidents.', area: 'Downtown', type: 'Roads', dept: 'Roads Department', category: 'roads', votes: 247, priority: 'critical', status: 'resolved', progress: 100, time: '2h ago' },
  { id: 'RIT-002', title: 'Street light not working near City Park', body: 'Multiple lights out for 2 weeks creating unsafe conditions.', area: 'North Zone', type: 'Electricity', dept: 'Electricity Department', category: 'electricity', votes: 134, priority: 'high', status: 'progress', progress: 60, time: '1d ago' },
  { id: 'RIT-003', title: 'Overflowing drainage on 5th Cross', body: 'Broken pipe causing flooding during rains.', area: 'South Zone', type: 'Drainage', dept: 'Drainage Department', category: 'sanitation', votes: 312, priority: 'critical', status: 'pending', progress: 15, time: '3d ago' },
  { id: 'RIT-004', title: 'Garbage pile near central bus stand', body: 'Uncollected garbage for over a week.', area: 'Central', type: 'Sanitation', dept: 'Sanitation Department', category: 'sanitation', votes: 98, priority: 'high', status: 'resolved', progress: 100, time: '5d ago' },
  { id: 'RIT-005', title: 'Water supply disruption — 3rd sector', body: 'No water supply for 4 days. 200+ households affected.', area: 'East District', type: 'Water', dept: 'Water Board', category: 'water', votes: 521, priority: 'critical', status: 'progress', progress: 45, time: '1d ago' },
  { id: 'RIT-006', title: 'Broken park bench and damaged pathways', body: 'Several benches broken, making park unsafe for elderly.', area: 'West District', type: 'Parks', dept: 'Parks Department', category: 'other', votes: 67, priority: 'medium', status: 'pending', progress: 0, time: '4d ago' },
]

export default function ComplaintsList({ filter }) {
  const [filteredComplaints, setFilteredComplaints] = useState([])
  const [displayList, setDisplayList] = useState([])
  const [itemsToShow, setItemsToShow] = useState(12)
  const [isLoading, setIsLoading] = useState(false)
  const sentinelRef = useRef()

  useEffect(() => {
    const fetchComplaints = async () => {
      setIsLoading(true)
      try {
        const params = {}
        if (filter?.area) params.area = filter.area
        if (filter?.dept) params.dept = filter.dept
        if (filter?.type) {
          const categoryMap = { road: 'roads', water: 'water', electric: 'electricity', sanitation: 'sanitation', safety: 'safety', other: 'other' }
          const category = categoryMap[filter.type.toLowerCase()]
          if (category) params.category = category
        }

        const response = await complaintsAPI.getAll(params)
        const fetched = response.data.data.complaints.map(c => ({
          id: c.id || c._id,
          trackingId: c.trackingId,
          area: c.area || 'Central',
          type: c.category ? c.category.charAt(0).toUpperCase() + c.category.slice(1) : 'Other',
          dept: c.dept || 'Public Works',
          category: c.category,
          title: c.title,
          body: c.description,
          votes: c.upvotes || 0,
          upvoted: false,
          status: c.status || 'pending',
          priority: c.priority || 'medium',
          time: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Today',
        }))
        setFilteredComplaints(fetched)
        setItemsToShow(12)
      } catch {
        // Fallback to mock data
        const f = filter || {}
        const mocked = MOCK_COMPLAINTS.filter(c => {
          if (f.area && c.area !== f.area) return false
          if (f.type && c.type.toLowerCase() !== f.type.toLowerCase()) return false
          if (f.dept && c.dept !== f.dept) return false
          return true
        })
        setFilteredComplaints(mocked)
        setItemsToShow(12)
      } finally {
        setIsLoading(false)
      }
    }

    fetchComplaints()
  }, [filter])

  useEffect(() => {
    setDisplayList(filteredComplaints.slice(0, itemsToShow))
  }, [filteredComplaints, itemsToShow])

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && itemsToShow < filteredComplaints.length) {
          setTimeout(() => setItemsToShow(n => Math.min(filteredComplaints.length, n + 12)), 400)
        }
      },
      { rootMargin: '200px', threshold: 0.1 }
    )
    if (sentinelRef.current) observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [filteredComplaints.length, itemsToShow])

  const handleUpvote = async (complaintId) => {
    try {
      const response = await complaintsAPI.upvote(complaintId)
      const { upvoteCount, userUpvoted } = response.data.data
      setFilteredComplaints(prev => prev.map(c =>
        c.id === complaintId ? { ...c, votes: upvoteCount, upvoted: userUpvoted } : c
      ))
    } catch {
      setFilteredComplaints(prev => prev.map(c =>
        c.id === complaintId ? { ...c, votes: (c.votes || 0) + (c.upvoted ? -1 : 1), upvoted: !c.upvoted } : c
      ))
    }
  }

  if (isLoading) {
    return (
      <div className="loading-sentinel">
        <div className="spinner"></div>
      </div>
    )
  }

  if (filteredComplaints.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div className="glass-card" style={{ padding: 40, maxWidth: 400, margin: '0 auto' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No Issues Found</h3>
          <p style={{ color: 'var(--white-muted)', fontSize: 14, marginBottom: 20 }}>Try adjusting your filters or check back later.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: 'var(--white-muted)' }}>
          Showing <span style={{ color: 'var(--cyan)', fontWeight: 700 }}>{displayList.length}</span> of{' '}
          <span style={{ color: 'var(--white)', fontWeight: 700 }}>{filteredComplaints.length}</span> issues
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--status-resolved)' }}>
          <span className="dot dot-green dot-pulse"></span>
          Live updates
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
        {displayList.map((complaint, i) => (
          <div
            key={complaint.id}
            style={{ animation: `fadeInUp 0.4s ease ${i * 0.07}s both` }}
          >
            <ComplaintCard c={complaint} onUp={handleUpvote} />
          </div>
        ))}
      </div>

      {/* Sentinel */}
      <div ref={sentinelRef} className="loading-sentinel">
        {displayList.length < filteredComplaints.length ? (
          <div className="spinner"></div>
        ) : (
          <span>✓ All issues loaded</span>
        )}
      </div>
    </div>
  )
}
