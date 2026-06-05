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

  const socialButtons = [
    { name: 'Google', icon: 'fab fa-google', color: '#17252A' },
    { name: 'Facebook', icon: 'fab fa-facebook', color: '#2B7A78' },
    { name: 'GitHub', icon: 'fab fa-github', color: '#3AAFA9' }
  ]

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, #17252A 0%, #2B7A78 50%, #3AAFA9 100%)` }}
    >
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div 
          className="absolute top-20 left-20 w-64 h-64 rounded-full blur-3xl animate-pulse opacity-20"
          style={{ backgroundColor: '#3AAFA9' }}
        ></div>
        <div 
          className="absolute bottom-20 right-20 w-80 h-80 rounded-full blur-3xl animate-pulse delay-1000 opacity-20"
          style={{ backgroundColor: '#DEF2F1' }}
        ></div>
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl animate-pulse delay-2000 opacity-10"
          style={{ backgroundColor: '#2B7A78' }}
        ></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div 
              className="absolute inset-0 rounded-2xl blur-sm opacity-75 animate-pulse"
              style={{ background: `linear-gradient(to r, #DEF2F1, #3AAFA9)` }}
            ></div>
            <div className="relative flex items-center justify-center space-x-3 px-6 py-3">
              <i className="fas fa-tools text-4xl text-white"></i>
              <h1 className="text-4xl font-black text-white">
                ResolveIT
              </h1>
            </div>
          </div>
          <p className="text-blue-200 mt-2 font-medium">
            {isLogin ? 'Welcome back to your civic platform' : 'Join the civic revolution'}
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Tab Switcher - FIXED CONTRAST */}
          <div className="flex bg-gray-50/50">
            <div className="flex-1 relative">
              <button
                onClick={() => setIsLogin(true)}
                className={`w-full py-4 px-6 font-bold text-center transition-all duration-300 flex items-center justify-center space-x-2 ${
                  isLogin ? 'transform scale-105' : 'text-gray-600 hover:bg-white/50'
                }`}
              >
                {/* Active tab styling - matches navbar */}
                {isLogin && (
                  <>
                    <div 
                      className="absolute inset-0 blur-sm opacity-70 transition-all duration-300"
                      style={{
                        background: `linear-gradient(to right, #17252A, #2B7A78)`
                      }}
                    ></div>
                    <div 
                      className="absolute inset-0 text-white font-bold flex items-center justify-center space-x-2"
                      style={{
                        background: `linear-gradient(to right, #17252A, #2B7A78)`
                      }}
                    >
                      <i className="fas fa-sign-in-alt"></i>
                      <span>Sign In</span>
                    </div>
                  </>
                )}
                
                {/* Inactive tab content */}
                <div className={`flex items-center space-x-2 ${isLogin ? 'opacity-0' : 'opacity-100'}`} style={{ color: '#17252A' }}>
                  <i className="fas fa-sign-in-alt"></i>
                  <span>Sign In</span>
                </div>
              </button>
            </div>
            
            <div className="flex-1 relative">
              <button
                onClick={() => setIsLogin(false)}
                className={`w-full py-4 px-6 font-bold text-center transition-all duration-300 flex items-center justify-center space-x-2 ${
                  !isLogin ? 'transform scale-105' : 'text-gray-600 hover:bg-white/50'
                }`}
              >
                {/* Active tab styling - matches navbar */}
                {!isLogin && (
                  <>
                    <div 
                      className="absolute inset-0 blur-sm opacity-70 transition-all duration-300"
                      style={{
                        background: `linear-gradient(to right, #17252A, #2B7A78)`
                      }}
                    ></div>
                    <div 
                      className="absolute inset-0 text-white font-bold flex items-center justify-center space-x-2"
                      style={{
                        background: `linear-gradient(to right, #17252A, #2B7A78)`
                      }}
                    >
                      <i className="fas fa-user-plus"></i>
                      <span>Sign Up</span>
                    </div>
                  </>
                )}
                
                {/* Inactive tab content */}
                <div className={`flex items-center space-x-2 ${!isLogin ? 'opacity-0' : 'opacity-100'}`} style={{ color: '#17252A' }}>
                  <i className="fas fa-user-plus"></i>
                  <span>Sign Up</span>
                </div>
              </button>
            </div>
          </div>

          {/* Form */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 rounded-xl text-white font-semibold text-center text-sm shadow-md animate-pulse" style={{ background: 'linear-gradient(to right, #e53e3e, #c53030)' }}>
                  ⚠️ {error}
                </div>
              )}
              {/* Name Field (Register Only) */}
              {!isLogin && (
                <div className="animate-fade-in">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <i className="fas fa-user mr-2" style={{ color: '#2B7A78' }}></i>
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl transition-all duration-300 pl-12 focus:outline-none focus:bg-white"
                      style={{ 
                        '--focus-border-color': '#2B7A78'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#2B7A78'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                    <div 
                      className="absolute left-4 top-1/2 transform -translate-y-1/2"
                      style={{ color: '#2B7A78' }}
                    >
                      <i className="fas fa-user"></i>
                    </div>
                  </div>
                </div>
              )}

              {/* Email Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                  <i className="fas fa-envelope mr-2" style={{ color: '#2B7A78' }}></i>
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl transition-all duration-300 pl-12 focus:outline-none focus:bg-white"
                    onFocus={(e) => e.target.style.borderColor = '#2B7A78'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <div 
                    className="absolute left-4 top-1/2 transform -translate-y-1/2"
                    style={{ color: '#2B7A78' }}
                  >
                    <i className="fas fa-envelope"></i>
                  </div>
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                  <i className="fas fa-lock mr-2" style={{ color: '#2B7A78' }}></i>
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Enter your password"
                    className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl transition-all duration-300 pl-12 focus:outline-none focus:bg-white"
                    onFocus={(e) => e.target.style.borderColor = '#2B7A78'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <div 
                    className="absolute left-4 top-1/2 transform -translate-y-1/2"
                    style={{ color: '#2B7A78' }}
                  >
                    <i className="fas fa-lock"></i>
                  </div>
                </div>
              </div>

              {/* Confirm Password (Register Only) */}
              {!isLogin && (
                <div className="animate-fade-in">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <i className="fas fa-shield-alt mr-2" style={{ color: '#2B7A78' }}></i>
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      placeholder="Confirm your password"
                      className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl transition-all duration-300 pl-12 focus:outline-none focus:bg-white"
                      onFocus={(e) => e.target.style.borderColor = '#2B7A78'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                    <div 
                      className="absolute left-4 top-1/2 transform -translate-y-1/2"
                      style={{ color: '#2B7A78' }}
                    >
                      <i className="fas fa-shield-alt"></i>
                    </div>
                  </div>
                </div>
              )}

              {/* User Type (Register Only) */}
              {!isLogin && (
                <div className="animate-fade-in">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <i className="fas fa-users mr-2" style={{ color: '#2B7A78' }}></i>
                    I am a
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { id: 'citizen', name: 'Citizen', icon: 'fas fa-user', desc: 'Report issues' },
                      { id: 'official', name: 'Official', icon: 'fas fa-user-tie', desc: 'Manage complaints' }
                    ].map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => handleInputChange('userType', type.id)}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 text-center ${
                          formData.userType === type.id
                            ? 'shadow-lg transform scale-105 text-white'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                        }`}
                        style={{
                          background: formData.userType === type.id 
                            ? `linear-gradient(to br, #17252A, #2B7A78)` 
                            : undefined,
                          borderColor: formData.userType === type.id ? '#2B7A78' : undefined
                        }}
                      >
                        <div className="mb-1">
                          <i 
                            className={`${type.icon} text-2xl`}
                            style={{ 
                              color: formData.userType === type.id ? 'white' : '#2B7A78' 
                            }}
                          ></i>
                        </div>
                        <div className="font-semibold text-sm">{type.name}</div>
                        <div className={`text-xs ${
                          formData.userType === type.id ? 'text-white/80' : 'text-gray-600'
                        }`}>
                          {type.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Terms & Conditions (Register Only) */}
              {!isLogin && (
                <div className="animate-fade-in">
                  <label className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.agreeToTerms}
                      onChange={(e) => handleInputChange('agreeToTerms', e.target.checked)}
                      className="w-5 h-5 rounded mt-1"
                      style={{ accentColor: '#2B7A78' }}
                    />
                    <span className="text-sm text-gray-700">
                      I agree to the{' '}
                      <a href="#" className="font-semibold hover:underline" style={{ color: '#2B7A78' }}>
                        Terms of Service
                      </a>
                      {' '}and{' '}
                      <a href="#" className="font-semibold hover:underline" style={{ color: '#2B7A78' }}>
                        Privacy Policy
                      </a>
                    </span>
                  </label>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 text-white font-bold text-lg rounded-xl transform hover:scale-105 hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group"
                style={{ background: `linear-gradient(to r, #17252A, #2B7A78)` }}
              >
                <span className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                <span className="relative flex items-center justify-center space-x-2">
                  {isLoading ? (
                    <>
                      <i className="fas fa-spinner animate-spin"></i>
                      <span>{isLogin ? 'Signing In...' : 'Creating Account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                      <i className="fas fa-arrow-right"></i>
                    </>
                  )}
                </span>
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-600 font-medium">Or continue with</span>
              </div>
            </div>

            {/* Social Login */}
            <div className="space-y-3">
              {socialButtons.map((social, index) => (
                <button
                  key={index}
                  className="w-full flex items-center justify-center space-x-3 py-3 px-4 border-2 border-gray-200 hover:border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 font-semibold text-gray-700 hover:shadow-md group"
                >
                  <i 
                    className={`${social.icon} text-xl group-hover:scale-110 transition-transform duration-300`}
                    style={{ color: social.color }}
                  ></i>
                  <span>Continue with {social.name}</span>
                </button>
              ))}
            </div>

            {/* Footer Links */}
            <div className="text-center mt-6 space-y-2">
              {isLogin ? (
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <button
                    onClick={() => setIsLogin(false)}
                    className="font-semibold hover:underline"
                    style={{ color: '#2B7A78' }}
                  >
                    Sign up here
                  </button>
                </p>
              ) : (
                <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <button
                    onClick={() => setIsLogin(true)}
                    className="font-semibold hover:underline"
                    style={{ color: '#2B7A78' }}
                  >
                    Sign in here
                  </button>
                </p>
              )}
              
              <p className="text-xs text-gray-500 mt-4 flex items-center justify-center">
                <i className="fas fa-shield-check mr-1" style={{ color: '#3AAFA9' }}></i>
                Protected by advanced security and privacy measures
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
