import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { complaintsAPI } from '../services/api'

export default function ComplaintMap() {
  const [mapComplaints, setMapComplaints] = useState([])

  useEffect(() => {
    const fetchMapComplaints = async () => {
      try {
        const response = await complaintsAPI.getAll({ limit: 100 })
        const fetched = response.data.data.complaints.map(c => {
          // Default lat/lng coordinates fallback if not present in the DB
          let lat = 28.6139
          let lng = 77.2090
          if (c.location && c.location.coordinates) {
            lat = c.location.coordinates.latitude || lat
            lng = c.location.coordinates.longitude || lng
          } else {
            // Generate minor offsets for mock rendering close to New Delhi coordinates
            lat = 28.61 + (Math.random() - 0.5) * 0.02
            lng = 77.20 + (Math.random() - 0.5) * 0.02
          }
          return {
            id: c.id || c._id,
            title: c.title,
            lat,
            lng,
            category: c.category ? c.category.charAt(0).toUpperCase() + c.category.slice(1) : 'Other',
            priority: c.priority ? c.priority.charAt(0).toUpperCase() + c.priority.slice(1) : 'Medium',
            status: c.status ? c.status.charAt(0).toUpperCase() + c.status.slice(1).replace('_', ' ') : 'Pending',
            description: c.description
          }
        })
        setMapComplaints(fetched)
      } catch (error) {
        console.error('Error fetching map complaints:', error)
      }
    }
    fetchMapComplaints()
  }, [])

  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  const categories = [
    { id: 'all', name: 'All Categories', icon: 'fas fa-globe', color: '#17252A' },
    { id: 'Roads', name: 'Roads', icon: 'fas fa-road', color: '#2B7A78' },
    { id: 'Water', name: 'Water', icon: 'fas fa-tint', color: '#3AAFA9' },
    { id: 'Electricity', name: 'Electricity', icon: 'fas fa-bolt', color: '#17252A' },
    { id: 'Sanitation', name: 'Sanitation', icon: 'fas fa-broom', color: '#2B7A78' }
  ]

  const statuses = [
    { id: 'all', name: 'All Status' },
    { id: 'Pending', name: 'Pending' },
    { id: 'In Progress', name: 'In Progress' },
    { id: 'Resolved', name: 'Resolved' }
  ]

  const filteredComplaints = mapComplaints.filter(complaint => {
    const categoryMatch = filterCategory === 'all' || complaint.category === filterCategory
    const statusMatch = filterStatus === 'all' || complaint.status === filterStatus
    return categoryMatch && statusMatch
  })

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'resolved': return '#2B7A78'
      case 'in progress': return '#3AAFA9'
      case 'pending': return '#DEF2F1'
      default: return '#17252A'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'critical': return '#17252A'
      case 'high': return '#17252A'
      case 'medium': return '#2B7A78'
      case 'low': return '#3AAFA9'
      default: return '#DEF2F1'
    }
  }

  return (
    <div 
      className="min-h-screen"
      style={{ background: `linear-gradient(to br, #DEF2F1, #3AAFA9)` }}
    >
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <i 
              className="fas fa-map-marked-alt text-4xl"
              style={{ color: '#17252A' }}
            ></i>
            <h1 
              className="text-4xl font-bold"
              style={{ color: '#17252A' }}
            >
              Complaint Map
            </h1>
          </div>
          <p className="text-gray-700 text-lg">Visualize and track civic issues in your area</p>
        </div>

        {/* Filters */}
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-8">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <i className="fas fa-filter" style={{ color: '#2B7A78' }}></i>
              <span className="font-semibold text-gray-700">Filters:</span>
            </div>
            
            <div className="flex space-x-4">
              <select 
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none transition-colors duration-300"
                style={{ focusBorderColor: '#2B7A78' }}
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none transition-colors duration-300"
              >
                {statuses.map(status => (
                  <option key={status.id} value={status.id}>{status.name}</option>
                ))}
              </select>
            </div>
            
            <div className="ml-auto text-sm text-gray-600 flex items-center">
              <i className="fas fa-map-pin mr-2" style={{ color: '#3AAFA9' }}></i>
              Showing {filteredComplaints.length} complaints
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Container */}
          <div className="lg:col-span-2">
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6 h-96">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <i className="fas fa-map mr-3" style={{ color: '#2B7A78' }}></i>
                  Interactive Map
                </h3>
                <div className="flex space-x-2">
                  <button 
                    className="p-2 rounded-lg transition-colors duration-300"
                    style={{ backgroundColor: '#DEF2F1', color: '#17252A' }}
                  >
                    <i className="fas fa-search-plus"></i>
                  </button>
                  <button 
                    className="p-2 rounded-lg transition-colors duration-300"
                    style={{ backgroundColor: '#DEF2F1', color: '#17252A' }}
                  >
                    <i className="fas fa-search-minus"></i>
                  </button>
                  <button 
                    className="p-2 rounded-lg transition-colors duration-300"
                    style={{ backgroundColor: '#DEF2F1', color: '#17252A' }}
                  >
                    <i className="fas fa-crosshairs"></i>
                  </button>
                </div>
              </div>
              
              {/* Placeholder Map */}
              <div 
                className="w-full h-64 rounded-xl flex items-center justify-center relative overflow-hidden"
                style={{ backgroundColor: '#DEF2F1' }}
              >
                <div className="text-center">
                  <i 
                    className="fas fa-map text-4xl mb-4"
                    style={{ color: '#2B7A78' }}
                  ></i>
                  <p className="text-gray-600 font-medium">Interactive Map Loading...</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Integration with Google Maps or OpenStreetMap
                  </p>
                </div>
                
                {/* Mock Map Pins */}
                {filteredComplaints.map((complaint, index) => (
                  <div 
                    key={complaint.id}
                    className="absolute animate-pulse cursor-pointer transform hover:scale-125 transition-transform duration-300"
                    style={{
                      left: `${20 + (index * 15)}%`,
                      top: `${30 + (index * 10)}%`,
                    }}
                    onClick={() => setSelectedComplaint(complaint)}
                  >
                    <div 
                      className="w-4 h-4 rounded-full shadow-lg"
                      style={{ backgroundColor: getPriorityColor(complaint.priority) }}
                    ></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Complaints List */}
          <div className="space-y-4">
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <i className="fas fa-list mr-3" style={{ color: '#2B7A78' }}></i>
                Nearby Complaints
              </h3>
              
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {filteredComplaints.map((complaint) => (
                  <div 
                    key={complaint.id}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                      selectedComplaint?.id === complaint.id 
                        ? 'shadow-lg transform scale-105' 
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                    }`}
                    style={{
                      backgroundColor: selectedComplaint?.id === complaint.id ? '#DEF2F1' : undefined,
                      borderColor: selectedComplaint?.id === complaint.id ? '#3AAFA9' : undefined
                    }}
                    onClick={() => setSelectedComplaint(complaint)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-gray-800 flex items-center">
                        <i 
                          className="fas fa-map-pin mr-2"
                          style={{ color: getPriorityColor(complaint.priority) }}
                        ></i>
                        {complaint.title}
                      </h4>
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getStatusColor(complaint.status) }}
                      ></div>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <i className="fas fa-tag mr-1" style={{ color: '#2B7A78' }}></i>
                        {complaint.category}
                      </span>
                      <span className="flex items-center">
                        <i className="fas fa-exclamation-triangle mr-1" style={{ color: '#2B7A78' }}></i>
                        {complaint.priority}
                      </span>
                    </div>
                    
                    <div className="mt-2">
                      <span 
                        className="px-2 py-1 text-xs font-semibold rounded-full text-white"
                        style={{ backgroundColor: getStatusColor(complaint.status) }}
                      >
                        {complaint.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fas fa-info-circle mr-2" style={{ color: '#2B7A78' }}></i>
                Map Legend
              </h4>
              
              <div className="space-y-3">
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-2">Priority Levels</h5>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {[
                      { name: 'Critical', color: '#17252A' },
                      { name: 'High', color: '#17252A' },
                      { name: 'Medium', color: '#2B7A78' },
                      { name: 'Low', color: '#3AAFA9' }
                    ].map((priority) => (
                      <div key={priority.name} className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: priority.color }}
                        ></div>
                        <span>{priority.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h5 className="text-sm font-semibold text-gray-700 mb-2">Status</h5>
                  <div className="space-y-1 text-xs">
                    {[
                      { name: 'Resolved', color: '#2B7A78' },
                      { name: 'In Progress', color: '#3AAFA9' },
                      { name: 'Pending', color: '#DEF2F1' }
                    ].map((status) => (
                      <div key={status.name} className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: status.color }}
                        ></div>
                        <span>{status.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Complaint Details */}
        {selectedComplaint && (
          <div className="mt-8 bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center">
                <i className="fas fa-info-circle mr-3" style={{ color: '#2B7A78' }}></i>
                Complaint Details
              </h3>
              <button 
                onClick={() => setSelectedComplaint(null)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-300"
              >
                <i className="fas fa-times text-gray-500"></i>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <h4 className="text-lg font-semibold text-gray-800 mb-2 flex items-center">
                  <i className="fas fa-file-alt mr-2" style={{ color: '#2B7A78' }}></i>
                  {selectedComplaint.title}
                </h4>
                <p className="text-gray-600 mb-4">
                  Detailed description of the complaint would appear here. This would include 
                  information about the issue, location details, and any additional context 
                  provided by the citizen who reported it.
                </p>
                
                <div className="flex space-x-4 text-sm">
                  <span className="flex items-center">
                    <i className="fas fa-map-marker-alt mr-1" style={{ color: '#2B7A78' }}></i>
                    Lat: {selectedComplaint.lat}, Lng: {selectedComplaint.lng}
                  </span>
                  <span className="flex items-center">
                    <i className="fas fa-calendar mr-1" style={{ color: '#2B7A78' }}></i>
                    Reported: 2 days ago
                  </span>
                </div>
              </div>
              
              <div>
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-600 block mb-1">Category</span>
                    <span 
                      className="px-3 py-1 text-sm font-semibold rounded-full text-white"
                      style={{ backgroundColor: '#2B7A78' }}
                    >
                      {selectedComplaint.category}
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-sm text-gray-600 block mb-1">Priority</span>
                    <span 
                      className="px-3 py-1 text-sm font-semibold rounded-full text-white"
                      style={{ backgroundColor: getPriorityColor(selectedComplaint.priority) }}
                    >
                      {selectedComplaint.priority}
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-sm text-gray-600 block mb-1">Status</span>
                    <span 
                      className="px-3 py-1 text-sm font-semibold rounded-full text-white"
                      style={{ backgroundColor: getStatusColor(selectedComplaint.status) }}
                    >
                      {selectedComplaint.status}
                    </span>
                  </div>
                  
                  <button 
                    className="w-full py-2 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                    style={{ background: `linear-gradient(to r, #17252A, #2B7A78)` }}
                  >
                    <i className="fas fa-eye mr-2"></i>
                    View Full Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
