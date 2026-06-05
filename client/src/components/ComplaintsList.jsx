// src/components/ComplaintsList.jsx
import { useEffect, useRef, useState } from "react"
import ComplaintCard from "./ComplaintCard"
import { complaintsAPI } from "../services/api"

function generateMockData(n = 100) {
  const areas = ["North", "South", "East", "West", "Central"]
  const types = ["Road", "Water", "Electric", "Sanitation", "Other"]
  const depts = ["Public Works", "Water Dept", "Electric Dept", "Health", "Civic"]

  const sampleTitles = [
    "Pothole on main road causing traffic issues",
    "Street light not working since last week",
    "Water leakage from municipal pipe",
    "Garbage not collected for 3 days",
    "Broken sidewalk near school",
    "Drainage system blocked during rains",
    "Electric pole tilting dangerously",
    "Public toilet needs maintenance",
    "Park benches damaged and unsafe",
    "Road divider broken after accident"
  ]

  const sampleDescriptions = [
    "This issue has been causing problems for residents and needs immediate attention from the concerned department.",
    "The problem started recently and is affecting daily life in our neighborhood. Please look into this matter urgently.",
    "Multiple residents have reported this issue. It's becoming a safety concern that requires quick resolution.",
    "We have tried contacting the local office but haven't received any response. This needs to be fixed soon.",
    "This is causing inconvenience to many people in the area. Hope the authorities will take swift action."
  ]

  const complaints = []
  for (let i = 1; i <= n; i++) {
    complaints.push({
      id: i,
      area: areas[Math.floor(Math.random() * areas.length)],
      type: types[Math.floor(Math.random() * types.length)],
      dept: depts[Math.floor(Math.random() * depts.length)],
      title: sampleTitles[Math.floor(Math.random() * sampleTitles.length)],
      body: sampleDescriptions[Math.floor(Math.random() * sampleDescriptions.length)],
      votes: Math.floor(Math.random() * 50) + 1,
      upvoted: Math.random() > 0.7,
      status: ['Pending', 'In Progress', 'Resolved', 'Under Review'][Math.floor(Math.random() * 4)],
      priority: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      reportedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    })
  }
  return complaints
}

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
          const categoryMap = {
            'road': 'roads',
            'water': 'water',
            'electric': 'electricity',
            'sanitation': 'sanitation',
            'safety': 'safety',
            'other': 'other'
          }
          const category = categoryMap[filter.type.toLowerCase()]
          if (category) params.category = category
        }

        const response = await complaintsAPI.getAll(params)
        const fetched = response.data.data.complaints.map(c => {
          return {
            id: c.id || c._id,
            area: c.area || 'Central',
            type: c.category ? c.category.charAt(0).toUpperCase() + c.category.slice(1) : 'Other',
            dept: c.dept || 'Public Works',
            title: c.title,
            body: c.description,
            votes: c.upvotes || 0,
            upvoted: false,
            status: c.status ? c.status.charAt(0).toUpperCase() + c.status.slice(1).replace('_', ' ') : 'Pending',
            priority: c.priority ? c.priority.charAt(0).toUpperCase() + c.priority.slice(1) : 'Medium',
            reportedAt: c.date || 'Today'
          }
        })
        setFilteredComplaints(fetched)
        setItemsToShow(12)
      } catch (error) {
        console.error('Error fetching complaints:', error)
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
        entries.forEach(entry => {
          if (entry.isIntersecting && itemsToShow < filteredComplaints.length) {
            setItemsToShow(prevItems => Math.min(filteredComplaints.length, prevItems + 12))
          }
        })
      },
      { root: null, rootMargin: "200px", threshold: 0.1 }
    )

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current)
    }

    return () => observer.disconnect()
  }, [filteredComplaints.length, itemsToShow])

  const handleUpvote = async (complaintId) => {
    try {
      const response = await complaintsAPI.upvote(complaintId)
      const { upvoteCount, userUpvoted } = response.data.data

      setFilteredComplaints(prev => prev.map(c => {
        if (c.id === complaintId) {
          return {
            ...c,
            votes: upvoteCount,
            upvoted: userUpvoted
          }
        }
        return c
      }))
    } catch (error) {
      console.error('Error upvoting complaint:', error)
      alert(error.response?.data?.message || 'Please log in to upvote issues.')
    }
  }

  if (filteredComplaints.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-gray-200/50 max-w-md mx-auto">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">No Complaints Found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your filters or check back later for new complaints.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
          >
            Reset Filters
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white/80 backdrop-blur-lg rounded-xl p-4 shadow-sm border border-gray-200/50">
        <div className="text-sm text-gray-600">
          Showing <span className="font-semibold text-blue-600">{displayList.length}</span> of{' '}
          <span className="font-semibold text-purple-600">{filteredComplaints.length}</span> complaints
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-500">Live updates</span>
        </div>
      </div>

      <div className="space-y-6">
        {displayList.map((complaint, index) => (
          <div
            key={complaint.id}
            className="transform transition-all duration-300"
            style={{
              animationDelay: `${index * 50}ms`,
              opacity: 0,
              animation: `fadeInUp 0.6s ease forwards ${index * 0.05}s`
            }}
          >
            <ComplaintCard c={complaint} onUp={handleUpvote} />
          </div>
        ))}
      </div>

      <div ref={sentinelRef} className="flex items-center justify-center py-8">
        {displayList.length < filteredComplaints.length ? (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200/50 flex items-center space-x-4">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-gray-600 font-medium">Loading more complaints...</span>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200/50 text-center">
            <div className="text-3xl mb-2">🎉</div>
            <p className="text-gray-600 font-medium">You've seen all complaints!</p>
            <p className="text-sm text-gray-500 mt-1">Check back later for new issues</p>
          </div>
        )}
      </div>
    </div>
  )
}
