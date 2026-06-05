import { useState } from 'react'
import Navbar from '../components/Navbar'

export default function LandingPage() {
  const [currentFeature, setCurrentFeature] = useState(0)
  
  const features = [
    {
      title: "Smart Issue Detection",
      description: "AI-powered categorization automatically routes your complaints to the right department",
      icon: "fas fa-robot"
    },
    {
      title: "Community Validation", 
      description: "Citizens can upvote similar issues to show community impact and priority",
      icon: "fas fa-users"
    },
    {
      title: "Real-time Tracking",
      description: "Get instant notifications and track your complaint from submission to resolution", 
      icon: "fas fa-bolt"
    },
    {
      title: "Anonymous Reporting",
      description: "Report sensitive issues without revealing your identity for safety",
      icon: "fas fa-user-secret"
    }
  ]

  const stats = [
    { number: "12,847", label: "Issues Resolved", icon: "fas fa-check-circle", color: "#2B7A78" },
    { number: "3.2k", label: "Active Citizens", icon: "fas fa-users", color: "#3AAFA9" },
    { number: "24hrs", label: "Average Response", icon: "fas fa-clock", color: "#17252A" },
    { number: "94%", label: "Resolution Rate", icon: "fas fa-chart-line", color: "#2B7A78" }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 overflow-hidden">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4">
        {/* Animated Background Elements */}
        <div 
          className="absolute top-20 left-10 w-64 h-64 rounded-full blur-3xl animate-pulse opacity-20"
          style={{ backgroundColor: '#3AAFA9' }}
        ></div>
        <div 
          className="absolute bottom-20 right-10 w-80 h-80 rounded-full blur-3xl animate-pulse delay-1000 opacity-20"
          style={{ backgroundColor: '#2B7A78' }}
        ></div>
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl animate-pulse delay-2000 opacity-10"
          style={{ backgroundColor: '#DEF2F1' }}
        ></div>

        <div className="relative z-10 text-center max-w-6xl mx-auto space-y-8">
          {/* Main Title */}
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-4 mb-6">
              <i 
                className="fas fa-tools text-6xl animate-pulse"
                style={{ color: '#2B7A78' }}
              ></i>
              <h1 
                className="text-6xl md:text-8xl font-black leading-tight"
                style={{ color: '#17252A' }}
              >
                ResolveIT
              </h1>
            </div>
            <div 
              className="w-40 h-2 rounded-full mx-auto animate-pulse"
              style={{ background: `linear-gradient(to right, #2B7A78, #3AAFA9)` }}
            ></div>
          </div>

          {/* Subtitle */}
          <h2 
            className="text-2xl md:text-4xl font-bold mb-6 animate-fade-in-up"
            style={{ color: '#17252A' }}
          >
            Transforming Civic Engagement Through Technology
          </h2>
          
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Report civic issues, track their progress, and build stronger communities. 
            Our AI-powered platform ensures your voice is heard and your city gets better.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
            <button 
              className="group relative px-8 py-4 text-white font-bold text-lg rounded-2xl transform hover:scale-105 hover:shadow-2xl transition-all duration-300 overflow-hidden"
              style={{ background: `linear-gradient(to right, #17252A, #2B7A78)` }}
            >
              <span className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
              <span className="relative flex items-center space-x-2">
                <i className="fas fa-rocket"></i>
                <span>Report an Issue</span>
              </span>
            </button>
            
            <button 
              className="group px-8 py-4 bg-white/80 backdrop-blur-lg hover:bg-white font-semibold text-lg rounded-2xl border-2 transform hover:scale-105 hover:shadow-xl transition-all duration-300"
              style={{ 
                color: '#17252A',
                borderColor: '#3AAFA9'
              }}
            >
              <span className="flex items-center space-x-2">
                <i className="fas fa-chart-bar"></i>
                <span>View Dashboard</span>
              </span>
            </button>
          </div>

          {/* Live Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16">
            {stats.map((stat, index) => (
              <div key={index} className="group bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border border-gray-200/50">
                <div className="flex items-center justify-center mb-4">
                  <i 
                    className={`${stat.icon} text-3xl group-hover:scale-110 transition-transform duration-300`}
                    style={{ color: stat.color }}
                  ></i>
                </div>
                <div 
                  className="text-3xl font-black mb-2"
                  style={{ color: stat.color }}
                >
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h3 
              className="text-4xl font-bold mb-4"
              style={{ color: '#17252A' }}
            >
              Powerful Features for Smart Cities
            </h3>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Advanced technology meets civic responsibility to create meaningful change
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Feature Cards */}
            <div className="space-y-6">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className={`group cursor-pointer p-6 rounded-2xl transition-all duration-500 ${
                    currentFeature === index 
                      ? 'text-white shadow-2xl scale-105' 
                      : 'bg-white/80 hover:bg-white hover:shadow-lg'
                  }`}
                  style={{
                    background: currentFeature === index 
                      ? `linear-gradient(to right, #17252A, #2B7A78)` 
                      : undefined
                  }}
                  onClick={() => setCurrentFeature(index)}
                >
                  <div className="flex items-start space-x-4">
                    <div 
                      className={`text-4xl p-3 rounded-xl ${
                        currentFeature === index ? 'bg-white/20' : ''
                      }`}
                      style={{
                        backgroundColor: currentFeature !== index ? '#DEF2F1' : undefined,
                        color: currentFeature !== index ? '#17252A' : undefined
                      }}
                    >
                      <i className={feature.icon}></i>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xl font-bold mb-2">{feature.title}</h4>
                      <p className={currentFeature === index ? 'text-white/90' : 'text-gray-600'}>
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Demo */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-gray-200/50">
              <div className="space-y-6">
                <div className="text-center">
                  <div className="mb-4">
                    <i 
                      className={`${features[currentFeature].icon} text-6xl animate-bounce`}
                      style={{ color: '#2B7A78' }}
                    ></i>
                  </div>
                  <h4 
                    className="text-2xl font-bold mb-2"
                    style={{ color: '#17252A' }}
                  >
                    {features[currentFeature].title}
                  </h4>
                  <p className="text-gray-600">
                    {features[currentFeature].description}
                  </p>
                </div>
                
                <div 
                  className="rounded-2xl p-6"
                  style={{ background: `linear-gradient(to br, #DEF2F1, #3AAFA9)` }}
                >
                  <div className="h-40 bg-white/50 rounded-xl flex items-center justify-center">
                    <i className="fas fa-cog text-4xl animate-spin text-gray-400"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-20 px-4 text-white"
        style={{ background: `linear-gradient(to right, #17252A, #2B7A78)` }}
      >
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h3 className="text-4xl font-bold mb-4">Ready to Transform Your City?</h3>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Join thousands of citizens already making a difference in their communities
          </p>
          
          <div className="flex flex-col md:flex-row gap-6 justify-center">
            <button className="group px-8 py-4 bg-white font-bold text-lg rounded-2xl transform hover:scale-105 hover:shadow-2xl transition-all duration-300 overflow-hidden"
              style={{ color: '#17252A' }}
            >
              <span className="relative flex items-center space-x-2">
                <i className="fas fa-play"></i>
                <span>Get Started Today</span>
              </span>
            </button>
            
            <button className="group px-8 py-4 border-2 border-white/50 hover:border-white hover:bg-white/10 font-semibold text-lg rounded-2xl transform hover:scale-105 transition-all duration-300">
              <span className="flex items-center space-x-2">
                <i className="fas fa-info-circle"></i>
                <span>Learn More</span>
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
