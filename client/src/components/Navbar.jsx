import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const [iconsLoaded, setIconsLoaded] = useState(false)

  useEffect(() => {
    // Force FontAwesome to load
    const loadFontAwesome = () => {
      if (typeof window !== 'undefined') {
        // Check if FontAwesome is loaded
        const testIcon = document.createElement('i')
        testIcon.className = 'fas fa-home'
        testIcon.style.position = 'absolute'
        testIcon.style.left = '-9999px'
        document.body.appendChild(testIcon)

        const checkLoaded = () => {
          const computed = window.getComputedStyle(testIcon, ':before')
          if (computed && computed.content && computed.content !== 'none' && computed.content !== '""') {
            setIconsLoaded(true)
            console.log('FontAwesome loaded!')
          } else {
            console.log('FontAwesome not loaded, retrying...')
            setTimeout(checkLoaded, 100)
          }
          document.body.removeChild(testIcon)
        }

        setTimeout(checkLoaded, 100)
      }
    }

    loadFontAwesome()
  }, [])

  return (
    <>
      {/* Dynamically load FontAwesome if not already loaded */}
      <link 
        rel="stylesheet" 
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" 
        crossOrigin="anonymous"
      />
      
      <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Animated Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div 
                  className="absolute inset-0 rounded-lg blur-sm group-hover:blur-md transition-all duration-300 opacity-70 group-hover:opacity-100"
                  style={{
                    background: `linear-gradient(to right, #17252A, #2B7A78)`
                  }}
                ></div>
                <div 
                  className="relative text-white font-bold text-xl px-4 py-2 rounded-lg transform group-hover:scale-105 transition-all duration-300 flex items-center space-x-2"
                  style={{
                    background: `linear-gradient(to right, #17252A, #2B7A78)`
                  }}
                >
                  <span className="text-lg">🔧</span>
                  <span>ResolveIT</span>
                </div>
              </div>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex space-x-1">
              {[
                { name: "Browse Issues", href: "/browse", emoji: "🔍" },
                { name: "Submit Complaint", href: "/submit", emoji: "📝" },
                { name: "Complaint Map", href: "/map", emoji: "🗺️" },
                { name: "Dashboard", href: "/dashboard", emoji: "📊" },
                { name: "Login", href: "/login", emoji: "👤" }
              ].map((item, index) => (
                <Link
                  key={index}
                  to={item.href}
                  className="relative px-4 py-2 text-gray-700 font-medium rounded-lg group overflow-hidden transition-all duration-300 hover:text-white"
                >
                  <span 
                    className="absolute inset-0 w-0 transition-all duration-300 ease-out group-hover:w-full rounded-lg"
                    style={{
                      background: `linear-gradient(to right, #2B7A78, #3AAFA9)`
                    }}
                  ></span>
                  <span className="relative z-10 transition-colors duration-300 flex items-center space-x-2">
                    <span className="text-sm">{item.emoji}</span>
                    <span>{item.name}</span>
                  </span>
                </Link>
              ))}
            </div>

            {/* Profile Section */}
            <div className="flex items-center space-x-3">
              {/* Notification Bell */}
              <button 
                className="relative p-3 rounded-full hover:shadow-lg transition-all duration-300 transform hover:scale-110"
                style={{
                  background: `linear-gradient(to right, #DEF2F1, #3AAFA9)`
                }}
              >
                <span className="text-lg" style={{ color: '#17252A' }}>
                  🔔
                </span>
                <span 
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full animate-pulse flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: '#2B7A78' }}
                >
                  3
                </span>
              </button>

              {/* Profile Avatar */}
              <Link to="/dashboard">
                <button 
                  className="p-3 rounded-full hover:shadow-lg transition-all duration-300 transform hover:scale-110"
                  style={{
                    background: `linear-gradient(to right, #17252A, #2B7A78)`
                  }}
                >
                  <span className="text-white text-lg">
                    👤
                  </span>
                </button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                className="p-2 rounded-lg text-white font-semibold flex items-center space-x-1"
                style={{
                  background: `linear-gradient(to right, #2B7A78, #3AAFA9)`
                }}
              >
                <span>☰</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}
