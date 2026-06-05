import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { usersAPI } from '../services/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : {
        name: "Anurag Ghosh",
        email: "ag9490@srmist.edu.in",
        avatar: "AG",
        complaintsSubmitted: 0,
        complaintsResolved: 0,
        complaintsInProgress: 0,
        complaintsPending: 0,
        reputation: 0,
        joinedDate: new Date().toISOString()
      }
    } catch {
      return {
        name: "Anurag Ghosh",
        email: "ag9490@srmist.edu.in",
        avatar: "AG",
        complaintsSubmitted: 0,
        complaintsResolved: 0,
        complaintsInProgress: 0,
        complaintsPending: 0,
        reputation: 0,
        joinedDate: new Date().toISOString()
      }
    }
  })

  const [recentComplaints, setRecentComplaints] = useState([])
  const [notifications, setNotifications] = useState([])
  const [hoveredStat, setHoveredStat] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (!token) {
      navigate('/login')
      return
    }

    const fetchData = async () => {
      try {
        setIsLoading(true)
        const profileRes = await usersAPI.getProfile()
        const fetchedUser = profileRes.data.data.user
        
        const complaintsRes = await usersAPI.getComplaints()
        const fetchedComplaints = complaintsRes.data.data.complaints.map(c => {
          let displayStatus = c.status;
          if (c.status === 'in_progress') displayStatus = 'In Progress';
          else if (c.status === 'pending') displayStatus = 'Pending';
          else if (c.status === 'resolved') displayStatus = 'Resolved';
          else if (c.status === 'rejected') displayStatus = 'Rejected';
          else if (c.status === 'closed') displayStatus = 'Closed';

          let displayPriority = c.priority;
          if (c.priority === 'low') displayPriority = 'Low';
          else if (c.priority === 'medium') displayPriority = 'Medium';
          else if (c.priority === 'high') displayPriority = 'High';
          else if (c.priority === 'critical') displayPriority = 'Critical';

          const categoryMap = {
            roads: 'Roads',
            water: 'Water',
            electricity: 'Electricity',
            sanitation: 'Sanitation',
            safety: 'Safety',
            other: 'Other'
          };
          const displayCategory = categoryMap[c.category] || 'Other';

          return {
            id: c.id || c._id,
            title: c.title,
            status: displayStatus,
            priority: displayPriority,
            category: displayCategory,
            submittedDate: c.createdAt ? c.createdAt.split('T')[0] : 'N/A',
            lastUpdate: c.updatedAt ? c.updatedAt.split('T')[0] : 'N/A',
            department: c.assignedTo || 'Unassigned',
            upvotes: c.upvotes || 0,
            trackingId: c.trackingId
          }
        })

        const notificationsRes = await usersAPI.getNotifications()
        const fetchedNotifications = notificationsRes.data.data.notifications.map(n => ({
          id: n._id,
          message: n.message,
          time: n.timeAgo || 'Just now',
          type: n.type.includes('resolve') ? 'resolved' : n.type.includes('upvote') ? 'community' : 'update',
          read: n.isRead
        }))

        const updatedUser = {
          ...fetchedUser,
          avatar: fetchedUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          joinedDate: fetchedUser.createdAt || new Date().toISOString(),
          complaintsSubmitted: complaintsRes.data.data.summary.total || 0,
          complaintsResolved: complaintsRes.data.data.summary.resolved || 0,
          complaintsInProgress: complaintsRes.data.data.summary.inProgress || 0,
          complaintsPending: complaintsRes.data.data.summary.pending || 0
        }
        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))

        setRecentComplaints(fetchedComplaints)
        setNotifications(fetchedNotifications)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
        if (error.response?.status === 401) {
          navigate('/login')
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [navigate])

  const categoriesList = ['Roads', 'Water', 'Electricity', 'Sanitation', 'Other']
  const prioritiesList = ['High', 'Medium', 'Low', 'Critical']
  
  const getCategoriesCount = (statusFilter) => {
    const counts = {}
    categoriesList.forEach(c => counts[c] = 0)
    
    recentComplaints
      .filter(c => !statusFilter || c.status.toLowerCase() === statusFilter.toLowerCase())
      .forEach(c => {
        if (counts[c.category] !== undefined) counts[c.category]++
        else counts['Other']++
      })
    
    return [
      { name: 'Roads', value: counts['Roads'] || 0, color: '#2B7A78' },
      { name: 'Water', value: counts['Water'] || 0, color: '#3AAFA9' },
      { name: 'Electricity', value: counts['Electricity'] || 0, color: '#17252A' },
      { name: 'Sanitation', value: counts['Sanitation'] || 0, color: '#DEF2F1' }
    ]
  }

  const getPrioritiesCount = (statusFilter) => {
    const counts = {}
    prioritiesList.forEach(p => counts[p] = 0)
    
    recentComplaints
      .filter(c => !statusFilter || c.status.toLowerCase() === statusFilter.toLowerCase())
      .forEach(c => {
        if (counts[c.priority] !== undefined) counts[c.priority]++
      })
    
    return [
      { name: 'High', value: counts['High'] || 0, color: '#17252A' },
      { name: 'Medium', value: counts['Medium'] || 0, color: '#2B7A78' },
      { name: 'Low', value: counts['Low'] || 0, color: '#3AAFA9' }
    ]
  }

  const graphData = {
    submitted: {
      categories: getCategoriesCount(null),
      priorities: getPrioritiesCount(null)
    },
    resolved: {
      categories: getCategoriesCount('resolved'),
      priorities: getPrioritiesCount('resolved')
    },
    inProgress: {
      categories: getCategoriesCount('in progress'),
      priorities: getPrioritiesCount('in progress')
    },
    pending: {
      categories: getCategoriesCount('pending'),
      priorities: getPrioritiesCount('pending')
    }
  }

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'resolved': return { bg: '#2B7A78', text: 'white' }
      case 'in progress': return { bg: '#3AAFA9', text: 'white' }
      case 'pending': return { bg: '#DEF2F1', text: '#17252A' }
      default: return { bg: '#DEF2F1', text: '#17252A' }
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high': return { bg: '#17252A', text: 'white' }
      case 'medium': return { bg: '#2B7A78', text: 'white' }
      case 'low': return { bg: '#3AAFA9', text: 'white' }
      default: return { bg: '#DEF2F1', text: '#17252A' }
    }
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: 'fas fa-chart-pie' },
    { id: 'complaints', name: 'My Complaints', icon: 'fas fa-clipboard-list' },
    { id: 'notifications', name: 'Notifications', icon: 'fas fa-bell' },
    { id: 'profile', name: 'Profile', icon: 'fas fa-user-cog' }
  ]

  // Graph components
  const BarChart = ({ data, title, type }) => {
    const maxValue = Math.max(...data.map(item => item.value))
    
    return (
      <div className="p-4 bg-white rounded-xl shadow-lg border border-gray-200">
        <h4 className="text-sm font-bold text-gray-800 mb-3 text-center">{title}</h4>
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className="w-16 text-xs text-gray-600 font-medium">{item.name}</div>
              <div className="flex-1 bg-gray-100 rounded-full h-4 relative overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500 flex items-center justify-end pr-1"
                  style={{ 
                    width: `${(item.value / maxValue) * 100}%`,
                    backgroundColor: item.color === '#DEF2F1' ? '#3AAFA9' : item.color
                  }}
                >
                  <span className="text-xs font-bold text-white">{item.value}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const DonutChart = ({ data, title }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0)
    let cumulativePercentage = 0
    
    return (
      <div className="p-4 bg-white rounded-xl shadow-lg border border-gray-200">
        <h4 className="text-sm font-bold text-gray-800 mb-3 text-center">{title}</h4>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <svg width="80" height="80" className="transform -rotate-90">
              <circle cx="40" cy="40" r="30" fill="none" stroke="#f3f4f6" strokeWidth="8"/>
              {data.map((item, index) => {
                const percentage = (item.value / total) * 100
                const strokeDasharray = `${percentage * 1.884} 188.4` // 2 * π * 30 = 188.4
                const strokeDashoffset = -(cumulativePercentage * 1.884)
                cumulativePercentage += percentage
                
                return (
                  <circle
                    key={index}
                    cx="40"
                    cy="40"
                    r="30"
                    fill="none"
                    stroke={item.color === '#DEF2F1' ? '#3AAFA9' : item.color}
                    strokeWidth="8"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                )
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold text-gray-800">{total}</span>
            </div>
          </div>
          <div className="space-y-1">
            {data.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color === '#DEF2F1' ? '#3AAFA9' : item.color }}
                ></div>
                <span className="text-xs text-gray-600">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen"
      style={{ background: `linear-gradient(to br, #DEF2F1, #3AAFA9)` }}
    >
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-xl border border-gray-200/50 p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="relative">
                  <div 
                    className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg"
                    style={{ background: `linear-gradient(to r, #17252A, #2B7A78)` }}
                  >
                    {user.avatar}
                  </div>
                  <div 
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white animate-pulse"
                    style={{ backgroundColor: '#3AAFA9' }}
                  ></div>
                </div>
                <div>
                  <h1 
                    className="text-3xl font-bold"
                    style={{ color: '#17252A' }}
                  >
                    Welcome back, {user.name}!
                  </h1>
                  <p className="text-gray-600 mt-1 flex items-center">
                    <i className="fas fa-calendar-alt mr-2"></i>
                    Member since {new Date(user.joinedDate).toLocaleDateString()}
                  </p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1">
                      <i className="fas fa-star" style={{ color: '#2B7A78' }}></i>
                      <span className="text-sm font-semibold text-gray-700">{user.reputation} Reputation</span>
                    </div>
                    <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                    <span className="text-sm text-gray-600 flex items-center">
                      <i className="fas fa-shield-check mr-1" style={{ color: '#3AAFA9' }}></i>
                      Active Citizen
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <button 
                  className="px-6 py-3 text-white font-semibold rounded-xl transform hover:scale-105 hover:shadow-lg transition-all duration-300 relative overflow-hidden group"
                  style={{ background: `linear-gradient(to r, #17252A, #2B7A78)` }}
                >
                  <span className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                  <span className="relative flex items-center space-x-2">
                    <i className="fas fa-plus-circle"></i>
                    <span>New Complaint</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards with Hover Graphs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 relative">
          {[
            { 
              label: 'Total Submitted', 
              value: user.complaintsSubmitted, 
              icon: 'fas fa-file-alt', 
              color: '#2B7A78',
              change: '+2 this month',
              key: 'submitted'
            },
            { 
              label: 'Resolved', 
              value: user.complaintsResolved, 
              icon: 'fas fa-check-circle', 
              color: '#3AAFA9',
              change: '+3 this month',
              key: 'resolved'
            },
            { 
              label: 'In Progress', 
              value: user.complaintsInProgress, 
              icon: 'fas fa-cog', 
              color: '#17252A',
              change: 'Avg 5 days',
              key: 'inProgress'
            },
            { 
              label: 'Pending', 
              value: user.complaintsPending, 
              icon: 'fas fa-clock', 
              color: '#17252A',
              change: 'Needs attention',
              key: 'pending'
            }
          ].map((stat, index) => (
            <div 
              key={index} 
              className="group bg-white/90 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl border border-gray-200/50 transform hover:-translate-y-2 transition-all duration-300 relative"
              onMouseEnter={() => setHoveredStat(stat.key)}
              onMouseLeave={() => setHoveredStat(null)}
            >
              <div className="flex items-center justify-between mb-4">
                <div 
                  className="p-3 rounded-xl text-3xl group-hover:scale-110 transition-transform duration-300"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <i className={stat.icon} style={{ color: stat.color }}></i>
                </div>
                <div 
                  className="text-2xl font-bold group-hover:scale-110 transition-transform duration-300"
                  style={{ color: stat.color }}
                >
                  {stat.value}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-1">{stat.label}</h3>
                <p className="text-xs font-medium" style={{ color: stat.color }}>
                  <i className="fas fa-chart-line mr-1"></i>
                  {stat.change}
                </p>
              </div>

              {/* Hover Graph Overlay */}
              {hoveredStat === stat.key && (
                <div className="absolute top-0 left-0 w-full h-full bg-white/95 backdrop-blur-sm rounded-2xl p-4 z-10 animate-fade-in">
                  <div className="grid grid-cols-1 gap-4 h-full">
                    <DonutChart 
                      data={graphData[stat.key].categories} 
                      title="By Category"
                    />
                    <BarChart 
                      data={graphData[stat.key].priorities} 
                      title="By Priority"
                      type="priority"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Tab Navigation - FIXED TO MATCH NAVBAR LOGO STYLE */}
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 mb-8">
          <div className="flex space-x-1 p-2">
            {tabs.map((tab) => (
              <div key={tab.id} className="flex-1">
                <button
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl font-bold transition-all duration-300 group relative ${
                    activeTab === tab.id
                      ? 'transform scale-105'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-800'
                  }`}
                >
                  {/* Active tab styling - matches navbar logo */}
                  {activeTab === tab.id && (
                    <>
                      <div 
                        className="absolute inset-0 rounded-lg blur-sm opacity-70 group-hover:opacity-100 transition-all duration-300"
                        style={{
                          background: `linear-gradient(to right, #17252A, #2B7A78)`
                        }}
                      ></div>
                      <div 
                        className="absolute inset-0 text-white font-bold rounded-lg transform transition-all duration-300 flex items-center justify-center space-x-2"
                        style={{
                          background: `linear-gradient(to right, #17252A, #2B7A78)`
                        }}
                      >
                        <i className={`${tab.icon} text-lg`}></i>
                        <span>{tab.name}</span>
                      </div>
                    </>
                  )}
                  
                  {/* Inactive tab content */}
                  <div className={`flex items-center space-x-2 ${activeTab === tab.id ? 'opacity-0' : 'opacity-100'}`}>
                    <i className={`${tab.icon} text-lg`}></i>
                    <span>{tab.name}</span>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Activity */}
              <div className="lg:col-span-2">
                <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                    <i className="fas fa-chart-line mr-3 text-2xl" style={{ color: '#2B7A78' }}></i>
                    Recent Activity
                  </h3>
                  <div className="space-y-4">
                    {recentComplaints.slice(0, 3).map((complaint) => {
                      const statusStyle = getStatusColor(complaint.status)
                      const priorityStyle = getPriorityColor(complaint.priority)
                      return (
                        <div key={complaint.id} className="group p-4 rounded-xl hover:bg-gray-50 transition-colors duration-300 border border-gray-100">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-300 flex items-center">
                              <i className="fas fa-file-alt mr-2" style={{ color: '#2B7A78' }}></i>
                              {complaint.title}
                            </h4>
                            <div className="flex space-x-2">
                              <span 
                                className="px-2 py-1 text-xs font-semibold rounded-full"
                                style={{ 
                                  backgroundColor: statusStyle.bg, 
                                  color: statusStyle.text 
                                }}
                              >
                                {complaint.status}
                              </span>
                              <span 
                                className="px-2 py-1 text-xs font-semibold rounded-full"
                                style={{ 
                                  backgroundColor: priorityStyle.bg, 
                                  color: priorityStyle.text 
                                }}
                              >
                                {complaint.priority}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center">
                              <i className="fas fa-hashtag mr-1"></i>
                              ID: {complaint.trackingId}
                            </span>
                            <span>•</span>
                            <span className="flex items-center">
                              <i className="fas fa-tag mr-1"></i>
                              {complaint.category}
                            </span>
                            <span>•</span>
                            <span className="flex items-center">
                              <i className="fas fa-thumbs-up mr-1"></i>
                              {complaint.upvotes} upvotes
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Quick Stats & Actions */}
              <div className="space-y-6">
                {/* Community Impact */}
                <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                    <i className="fas fa-trophy mr-2 text-lg" style={{ color: '#2B7A78' }}></i>
                    Community Impact
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 flex items-center">
                        <i className="fas fa-thumbs-up mr-2" style={{ color: '#3AAFA9' }}></i>
                        Total Upvotes
                      </span>
                      <span className="font-bold" style={{ color: '#2B7A78' }}>127</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 flex items-center">
                        <i className="fas fa-hands-helping mr-2" style={{ color: '#3AAFA9' }}></i>
                        Issues Helped Resolve
                      </span>
                      <span className="font-bold" style={{ color: '#2B7A78' }}>23</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 flex items-center">
                        <i className="fas fa-medal mr-2" style={{ color: '#3AAFA9' }}></i>
                        Community Rank
                      </span>
                      <span className="font-bold" style={{ color: '#2B7A78' }}>#42</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                    <i className="fas fa-bolt mr-2 text-lg" style={{ color: '#2B7A78' }}></i>
                    Quick Actions
                  </h4>
                  <div className="space-y-3">
                    <button 
                      className="w-full p-3 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                      style={{ background: `linear-gradient(to r, #17252A, #2B7A78)` }}
                    >
                      <i className="fas fa-plus-circle mr-2"></i>
                      Report New Issue
                    </button>
                    <button className="w-full p-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors duration-300">
                      <i className="fas fa-search mr-2"></i>
                      Browse Community Issues
                    </button>
                    <button className="w-full p-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors duration-300">
                      <i className="fas fa-map-marked-alt mr-2"></i>
                      View Issue Map
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'complaints' && (
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <i className="fas fa-clipboard-list mr-3 text-2xl" style={{ color: '#2B7A78' }}></i>
                  My Complaints
                </h3>
                <div className="flex space-x-2">
                  <select 
                    className="px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none transition-colors duration-300"
                    style={{ focusBorderColor: '#2B7A78' }}
                  >
                    <option>All Status</option>
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-4">
                {recentComplaints.map((complaint) => {
                  const statusStyle = getStatusColor(complaint.status)
                  const priorityStyle = getPriorityColor(complaint.priority)
                  return (
                    <div key={complaint.id} className="group p-6 bg-gray-50/50 hover:bg-white rounded-xl transition-all duration-300 border border-gray-100 hover:shadow-md">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-300 flex items-center">
                              <i className="fas fa-file-alt mr-2" style={{ color: '#2B7A78' }}></i>
                              {complaint.title}
                            </h4>
                            <span 
                              className="text-xs px-2 py-1 rounded-full"
                              style={{ backgroundColor: '#DEF2F1', color: '#17252A' }}
                            >
                              {complaint.trackingId}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                            <span className="flex items-center">
                              <i className="fas fa-tag mr-1" style={{ color: '#2B7A78' }}></i>
                              {complaint.category}
                            </span>
                            <span className="flex items-center">
                              <i className="fas fa-building mr-1" style={{ color: '#2B7A78' }}></i>
                              {complaint.department}
                            </span>
                            <span className="flex items-center">
                              <i className="fas fa-calendar mr-1" style={{ color: '#2B7A78' }}></i>
                              Submitted: {complaint.submittedDate}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span 
                              className="px-3 py-1 text-sm font-semibold rounded-full"
                              style={{ 
                                backgroundColor: statusStyle.bg, 
                                color: statusStyle.text 
                              }}
                            >
                              {complaint.status}
                            </span>
                            <span 
                              className="px-3 py-1 text-sm font-semibold rounded-full"
                              style={{ 
                                backgroundColor: priorityStyle.bg, 
                                color: priorityStyle.text 
                              }}
                            >
                              {complaint.priority}
                            </span>
                            <span 
                              className="px-3 py-1 text-sm rounded-full"
                              style={{ backgroundColor: '#DEF2F1', color: '#17252A' }}
                            >
                              <i className="fas fa-thumbs-up mr-1"></i>
                              {complaint.upvotes} upvotes
                            </span>
                          </div>
                        </div>
                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <button 
                            className="p-2 rounded-lg transition-colors duration-300"
                            style={{ backgroundColor: '#DEF2F1', color: '#17252A' }}
                          >
                            <i className="fas fa-eye text-sm"></i>
                          </button>
                          <button 
                            className="p-2 rounded-lg transition-colors duration-300"
                            style={{ backgroundColor: '#3AAFA9', color: 'white' }}
                          >
                            <i className="fas fa-phone text-sm"></i>
                          </button>
                        </div>
                      </div>
                      
                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                        <div className="text-xs text-gray-600 mb-1 flex items-center">
                          <i className="fas fa-clock mr-1"></i>
                          Last Update: {complaint.lastUpdate}
                        </div>
                        <div className="text-sm text-gray-700">
                          {complaint.status === 'In Progress' && "Your complaint has been assigned to the relevant department and work is in progress."}
                          {complaint.status === 'Resolved' && "This issue has been successfully resolved. Thank you for reporting!"}
                          {complaint.status === 'Pending' && "Your complaint is being reviewed and will be assigned to the appropriate department soon."}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <i className="fas fa-bell mr-3 text-2xl" style={{ color: '#2B7A78' }}></i>
                  Notifications
                </h3>
                <button 
                  className="text-sm font-semibold hover:underline"
                  style={{ color: '#2B7A78' }}
                >
                  Mark All as Read
                </button>
              </div>
              
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`p-4 rounded-xl border transition-all duration-300 ${
                      !notification.read 
                        ? 'hover:bg-blue-100' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                    style={{
                      backgroundColor: !notification.read ? '#DEF2F1' : undefined,
                      borderColor: !notification.read ? '#3AAFA9' : undefined
                    }}
                  >
                    <div className="flex items-start space-x-3">
                      <div 
                        className="p-2 rounded-full text-lg"
                        style={{
                          backgroundColor: notification.type === 'update' ? '#2B7A78' :
                                         notification.type === 'resolved' ? '#3AAFA9' : '#17252A',
                          color: 'white'
                        }}
                      >
                        {notification.type === 'update' ? <i className="fas fa-info-circle"></i> : 
                         notification.type === 'resolved' ? <i className="fas fa-check-circle"></i> :
                         <i className="fas fa-users"></i>}
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-800 font-medium mb-1">{notification.message}</p>
                        <p className="text-sm text-gray-600 flex items-center">
                          <i className="fas fa-clock mr-1"></i>
                          {notification.time}
                        </p>
                      </div>
                      {!notification.read && (
                        <div 
                          className="w-3 h-3 rounded-full animate-pulse"
                          style={{ backgroundColor: '#2B7A78' }}
                        ></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                  <i className="fas fa-user-cog mr-3 text-2xl" style={{ color: '#2B7A78' }}></i>
                  Profile Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <i className="fas fa-user mr-2" style={{ color: '#2B7A78' }}></i>
                      Full Name
                    </label>
                    <input 
                      type="text" 
                      value={user.name} 
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none transition-colors duration-300"
                      style={{ focusBorderColor: '#2B7A78' }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <i className="fas fa-envelope mr-2" style={{ color: '#2B7A78' }}></i>
                      Email Address
                    </label>
                    <input 
                      type="email" 
                      value={user.email} 
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none transition-colors duration-300"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <i className="fas fa-phone mr-2" style={{ color: '#2B7A78' }}></i>
                      Phone Number
                    </label>
                    <input 
                      type="tel" 
                      placeholder="+91 98765 43210" 
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none transition-colors duration-300"
                    />
                  </div>
                  <button 
                    className="w-full py-3 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                    style={{ background: `linear-gradient(to r, #17252A, #2B7A78)` }}
                  >
                    <i className="fas fa-save mr-2"></i>
                    Update Profile
                  </button>
                </div>
              </div>

              {/* FIXED PREFERENCES WITH TEAL TOGGLES */}
              <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                  <i className="fas fa-cogs mr-3 text-2xl" style={{ color: '#2B7A78' }}></i>
                  Preferences
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium flex items-center">
                      <i className="fas fa-envelope mr-2" style={{ color: '#2B7A78' }}></i>
                      Email Notifications
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div 
                        className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                        style={{ 
                          '--tw-ring-color': '#2B7A7850',
                          backgroundColor: 'var(--peer-checked-bg, #2B7A78)'
                        }}
                      ></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium flex items-center">
                      <i className="fas fa-sms mr-2" style={{ color: '#2B7A78' }}></i>
                      SMS Notifications
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div 
                        className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                        style={{ 
                          '--tw-ring-color': '#2B7A7850'
                        }}
                      ></div>
                      <style jsx>{`
                        input:checked + div {
                          background-color: #2B7A78 !important;
                        }
                      `}</style>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium flex items-center">
                      <i className="fas fa-users mr-2" style={{ color: '#2B7A78' }}></i>
                      Community Updates
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div 
                        className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                        style={{ 
                          '--tw-ring-color': '#2B7A7850'
                        }}
                      ></div>
                      <style jsx>{`
                        input:checked + div {
                          background-color: #2B7A78 !important;
                        }
                      `}</style>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add CSS animations */}
      <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 0.5s ease-in-out;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
