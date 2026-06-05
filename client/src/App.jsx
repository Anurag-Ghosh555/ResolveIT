import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import ComplaintForm from './pages/ComplaintForm'
import Authentication from './pages/Authentication'
import ComplaintMap from './pages/ComplaintMap'

// Import your existing components for the browse page
import Navbar from "./components/Navbar"
import Filters from "./components/Filters"
import ComplaintsList from "./components/ComplaintsList"
import { useState } from "react"

// Your original browse complaints page - Updated with ResolveIT teal theme
function BrowseComplaints() {
  const [f, setF] = useState({ area: "", type: "", dept: "" })
  const areas = ["North", "South", "East", "West", "Central"]
  const types = ["Road", "Water", "Electric", "Sanitation", "Other"]
  const depts = ["Public Works", "Water Dept", "Electric Dept", "Health", "Civic"]

  function onChange(k, v) {
    setF(prev => ({ ...prev, [k]: v }))
  }

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{ background: `linear-gradient(to bottom right, #DEF2F1, #3AAFA9)` }}
    >
      {/* Updated background elements with teal colors */}
      <div 
        className="absolute top-0 left-0 w-72 h-72 rounded-full blur-3xl animate-pulse opacity-20"
        style={{ backgroundColor: '#3AAFA9' }}
      ></div>
      <div 
        className="absolute bottom-0 right-0 w-96 h-96 rounded-full blur-3xl animate-pulse delay-1000 opacity-20"
        style={{ backgroundColor: '#2B7A78' }}
      ></div>
      
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6 relative z-10">
        <div className="text-center mb-8 space-y-4">
          {/* Updated title with teal gradient */}
          <h1 
            className="text-4xl font-bold bg-clip-text text-transparent animate-pulse"
            style={{
              background: `linear-gradient(to right, #17252A, #2B7A78, #3AAFA9)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}
          >
            Browse Community Issues
          </h1>
          <p 
            className="text-lg font-medium"
            style={{ color: '#17252A' }}
          >
            Explore and support issues in your area
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <Filters areas={areas} types={types} depts={depts} sel={f} onChange={onChange} />
          </div>
          
          <div className="lg:col-span-3 space-y-6">
            <div className="flex items-center justify-between">
              <div 
                className="text-sm font-semibold bg-white/80 backdrop-blur-lg px-4 py-2 rounded-full shadow-sm border border-gray-200/50"
                style={{ color: '#17252A' }}
              >
                🔍 Showing complaints matching filters
              </div>
              
              {/* Additional filter info */}
              <div className="hidden md:flex items-center space-x-2">
                {f.area && (
                  <span 
                    className="px-3 py-1 text-sm font-semibold rounded-full text-white"
                    style={{ backgroundColor: '#2B7A78' }}
                  >
                    📍 {f.area}
                  </span>
                )}
                {f.type && (
                  <span 
                    className="px-3 py-1 text-sm font-semibold rounded-full text-white"
                    style={{ backgroundColor: '#3AAFA9' }}
                  >
                    🏷️ {f.type}
                  </span>
                )}
                {f.dept && (
                  <span 
                    className="px-3 py-1 text-sm font-semibold rounded-full text-white"
                    style={{ backgroundColor: '#17252A' }}
                  >
                    🏢 {f.dept}
                  </span>
                )}
              </div>
            </div>
            
            <ComplaintsList filter={f} />
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          className="p-4 rounded-full text-white font-bold shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 flex items-center space-x-2"
          style={{ background: `linear-gradient(to right, #17252A, #2B7A78)` }}
        >
          <span className="text-xl">📝</span>
          <span className="hidden md:inline">Quick Report</span>
        </button>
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
