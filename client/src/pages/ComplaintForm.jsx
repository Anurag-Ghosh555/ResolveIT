import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { complaintsAPI } from '../services/api'

export default function ComplaintForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    location: '',
    anonymous: false,
    images: [],
    contactMethod: 'email'
  })
  
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const categories = [
    { id: 'roads', name: 'Roads & Transportation', icon: 'fas fa-road', color: '#2B7A78' },
    { id: 'water', name: 'Water Supply', icon: 'fas fa-tint', color: '#3AAFA9' },
    { id: 'electricity', name: 'Electricity', icon: 'fas fa-bolt', color: '#17252A' },
    { id: 'sanitation', name: 'Sanitation & Cleanliness', icon: 'fas fa-broom', color: '#2B7A78' },
    { id: 'safety', name: 'Public Safety', icon: 'fas fa-shield-alt', color: '#17252A' },
    { id: 'other', name: 'Other Issues', icon: 'fas fa-clipboard-list', color: '#3AAFA9' }
  ]

  const priorities = [
    { id: 'low', name: 'Low', color: '#3AAFA9', description: 'Minor issue, can wait', icon: 'fas fa-circle' },
    { id: 'medium', name: 'Medium', color: '#2B7A78', description: 'Moderate urgency', icon: 'fas fa-exclamation' },
    { id: 'high', name: 'High', color: '#17252A', description: 'Urgent attention needed', icon: 'fas fa-exclamation-triangle' },
    { id: 'critical', name: 'Critical', color: '#17252A', description: 'Emergency situation', icon: 'fas fa-fire' }
  ]

  const steps = [
    { id: 1, name: 'Basic Info', icon: 'fas fa-info-circle' },
    { id: 2, name: 'Details', icon: 'fas fa-clipboard-list' },
    { id: 3, name: 'Evidence', icon: 'fas fa-camera' },
    { id: 4, name: 'Review', icon: 'fas fa-check-circle' }
  ]

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleFileUpload = (files) => {
    const newImages = Array.from(files).slice(0, 5 - formData.images.length)
    setFormData(prev => ({ 
      ...prev, 
      images: [...prev.images, ...newImages.map(file => ({
        file,
        preview: URL.createObjectURL(file),
        name: file.name
      }))]
    }))
  }

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files)
    }
  }

  const navigate = useNavigate()

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const data = new FormData()
      data.append('title', formData.title)
      data.append('description', formData.description)
      data.append('category', formData.category)
      data.append('priority', formData.priority)
      data.append('isAnonymous', formData.anonymous)
      data.append('contactMethod', formData.contactMethod)
      
      const parts = formData.location.split(',')
      const city = parts.length > 1 ? parts[parts.length - 1].trim() : formData.location.trim() || 'Delhi'
      const address = formData.location.trim() || 'Main Street'
      
      data.append('location[address]', address)
      data.append('location[city]', city)

      formData.images.forEach(image => {
        data.append('images', image.file)
      })

      await complaintsAPI.create(data)
      setIsSubmitting(false)
      alert('Complaint submitted successfully!')
      navigate('/dashboard')
    } catch (error) {
      console.error('Submission error:', error)
      alert(error.response?.data?.message || 'Error submitting complaint. Please try again.')
      setIsSubmitting(false)
    }
  }

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  return (
    <div 
      className="min-h-screen"
      style={{ background: `linear-gradient(to br, #DEF2F1, #3AAFA9)` }}
    >
      <Navbar />
      
      <div className="max-w-4xl mx-auto p-6 pt-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <i 
              className="fas fa-plus-circle text-4xl"
              style={{ color: '#17252A' }}
            ></i>
            <h1 
              className="text-4xl font-bold"
              style={{ color: '#17252A' }}
            >
              Submit Your Complaint
            </h1>
          </div>
          <p className="text-gray-700 text-lg">Help us make your community better by reporting issues</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-center space-x-4 mb-4">
            {steps.map((step) => (
              <div key={step.id} className="flex items-center">
                <div 
                  className={`flex items-center justify-center w-12 h-12 rounded-full font-bold transition-all duration-300 ${
                    currentStep >= step.id ? 'text-white shadow-lg' : 'bg-gray-200 text-gray-500'
                  }`}
                  style={{
                    background: currentStep >= step.id 
                      ? `linear-gradient(to right, #17252A, #2B7A78)` 
                      : undefined
                  }}
                >
                  {currentStep > step.id ? (
                    <i className="fas fa-check"></i>
                  ) : (
                    <i className={step.icon}></i>
                  )}
                </div>
                {step.id < 4 && (
                  <div 
                    className={`w-16 h-1 mx-2 transition-all duration-300 ${
                      currentStep > step.id ? '' : 'bg-gray-200'
                    }`}
                    style={{
                      background: currentStep > step.id 
                        ? `linear-gradient(to right, #2B7A78, #3AAFA9)` 
                        : undefined
                    }}
                  ></div>
                )}
              </div>
            ))}
          </div>
          <div className="text-center text-sm text-gray-600">
            Step {currentStep} of 4: {steps.find(s => s.id === currentStep)?.name}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl border border-gray-200/50 overflow-hidden">
          <div className="p-8">
            
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center space-x-3 mb-6">
                  <i 
                    className="fas fa-info-circle text-2xl"
                    style={{ color: '#2B7A78' }}
                  ></i>
                  <h3 
                    className="text-2xl font-bold"
                    style={{ color: '#17252A' }}
                  >
                    Basic Information
                  </h3>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="fas fa-edit mr-2"></i>
                    Complaint Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Brief description of the issue..."
                    className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl transition-all duration-300 text-lg focus:outline-none focus:bg-white"
                    onFocus={(e) => e.target.style.borderColor = '#2B7A78'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="fas fa-tags mr-2"></i>
                    Category *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => handleInputChange('category', category.id)}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                          formData.category === category.id
                            ? 'shadow-lg transform scale-105'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md bg-white'
                        }`}
                        style={{
                          background: formData.category === category.id 
                            ? '#DEF2F1' 
                            : undefined,
                          borderColor: formData.category === category.id ? '#2B7A78' : undefined,
                          color: formData.category === category.id ? '#17252A' : undefined
                        }}
                      >
                        <div className="mb-2">
                          <i 
                            className={`${category.icon} text-2xl`}
                            style={{ 
                              color: formData.category === category.id ? '#17252A' : category.color 
                            }}
                          ></i>
                        </div>
                        <div className="font-semibold text-sm">{category.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="fas fa-map-marker-alt mr-2"></i>
                    Location *
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Street address, landmark, or area..."
                    className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl transition-all duration-300 text-lg focus:outline-none focus:bg-white"
                    onFocus={(e) => e.target.style.borderColor = '#2B7A78'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Details */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center space-x-3 mb-6">
                  <i 
                    className="fas fa-clipboard-list text-2xl"
                    style={{ color: '#2B7A78' }}
                  ></i>
                  <h3 
                    className="text-2xl font-bold"
                    style={{ color: '#17252A' }}
                  >
                    Detailed Description
                  </h3>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="fas fa-exclamation-triangle mr-2"></i>
                    Priority Level
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {priorities.map((priority) => (
                      <button
                        key={priority.id}
                        type="button"
                        onClick={() => handleInputChange('priority', priority.id)}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 text-center ${
                          formData.priority === priority.id
                            ? 'shadow-lg transform scale-105'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                        style={{
                          background: formData.priority === priority.id 
                            ? '#3AAFA9' 
                            : undefined,
                          borderColor: formData.priority === priority.id ? '#2B7A78' : undefined,
                          color: formData.priority === priority.id ? 'white' : undefined
                        }}
                      >
                        <div className="mb-2">
                          <i 
                            className={`${priority.icon} text-xl`}
                            style={{ 
                              color: formData.priority === priority.id ? 'white' : priority.color 
                            }}
                          ></i>
                        </div>
                        <div className="font-semibold mb-1">{priority.name}</div>
                        <div className={`text-xs ${
                          formData.priority === priority.id ? 'text-white/80' : 'text-gray-600'
                        }`}>
                          {priority.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="fas fa-align-left mr-2"></i>
                    Detailed Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Provide a detailed description of the issue, when it occurred, and how it affects the community..."
                    rows={8}
                    className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl transition-all duration-300 text-lg resize-none focus:outline-none focus:bg-white"
                    onFocus={(e) => e.target.style.borderColor = '#2B7A78'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="anonymous"
                    checked={formData.anonymous}
                    onChange={(e) => handleInputChange('anonymous', e.target.checked)}
                    className="w-5 h-5 rounded"
                    style={{ accentColor: '#2B7A78' }}
                  />
                  <label htmlFor="anonymous" className="text-gray-700 font-medium flex items-center">
                    <i className="fas fa-user-secret mr-2"></i>
                    Submit anonymously (your identity will be protected)
                  </label>
                </div>
              </div>
            )}

            {/* Step 3: Evidence */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center space-x-3 mb-6">
                  <i 
                    className="fas fa-camera text-2xl"
                    style={{ color: '#2B7A78' }}
                  ></i>
                  <h3 
                    className="text-2xl font-bold"
                    style={{ color: '#17252A' }}
                  >
                    Upload Evidence
                  </h3>
                </div>
                
                <div
                  className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ${
                    dragActive 
                      ? 'border-gray-400 bg-gray-50' 
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="text-center">
                    <i 
                      className="fas fa-cloud-upload-alt text-4xl mb-4"
                      style={{ color: '#2B7A78' }}
                    ></i>
                    <h4 
                      className="text-lg font-semibold mb-2"
                      style={{ color: '#17252A' }}
                    >
                      Upload Photos or Videos
                    </h4>
                    <p className="text-gray-600 mb-4">
                      Drag and drop files here or click to browse
                    </p>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={(e) => handleFileUpload(e.target.files)}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="inline-block px-6 py-3 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 cursor-pointer"
                      style={{ background: `linear-gradient(to right, #2B7A78, #3AAFA9)` }}
                    >
                      <i className="fas fa-plus mr-2"></i>
                      Choose Files
                    </label>
                    <p className="text-xs text-gray-500 mt-2">
                      Maximum 5 files, up to 10MB each
                    </p>
                  </div>
                </div>

                {/* Image Preview */}
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image.preview}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-32 object-cover rounded-xl shadow-md"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-sm font-bold hover:bg-red-600"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Review */}
            {currentStep === 4 && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center space-x-3 mb-6">
                  <i 
                    className="fas fa-check-circle text-2xl"
                    style={{ color: '#2B7A78' }}
                  ></i>
                  <h3 
                    className="text-2xl font-bold"
                    style={{ color: '#17252A' }}
                  >
                    Review Your Complaint
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-2">
                      <i className="fas fa-edit" style={{ color: '#2B7A78' }}></i>
                      <h4 className="font-semibold text-gray-700">Title</h4>
                    </div>
                    <p className="text-gray-900">{formData.title}</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-2">
                      <i className="fas fa-tags" style={{ color: '#2B7A78' }}></i>
                      <h4 className="font-semibold text-gray-700">Category & Priority</h4>
                    </div>
                    <div className="flex space-x-4">
                      <span 
                        className="px-3 py-1 text-white rounded-full text-sm font-semibold"
                        style={{ backgroundColor: '#2B7A78' }}
                      >
                        {categories.find(c => c.id === formData.category)?.name}
                      </span>
                      <span 
                        className="px-3 py-1 text-white rounded-full text-sm font-semibold"
                        style={{ backgroundColor: '#3AAFA9' }}
                      >
                        {priorities.find(p => p.id === formData.priority)?.name} Priority
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-2">
                      <i className="fas fa-map-marker-alt" style={{ color: '#2B7A78' }}></i>
                      <h4 className="font-semibold text-gray-700">Location</h4>
                    </div>
                    <p className="text-gray-900">{formData.location}</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-2">
                      <i className="fas fa-align-left" style={{ color: '#2B7A78' }}></i>
                      <h4 className="font-semibold text-gray-700">Description</h4>
                    </div>
                    <p className="text-gray-900 whitespace-pre-wrap">{formData.description}</p>
                  </div>
                  
                  {formData.images.length > 0 && (
                    <div className="bg-gray-50 rounded-xl p-6">
                      <div className="flex items-center space-x-2 mb-2">
                        <i className="fas fa-paperclip" style={{ color: '#2B7A78' }}></i>
                        <h4 className="font-semibold text-gray-700">Attachments</h4>
                      </div>
                      <div className="flex space-x-2">
                        {formData.images.map((image, index) => (
                          <img
                            key={index}
                            src={image.preview}
                            alt={`Attachment ${index + 1}`}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div 
                  className="border rounded-xl p-6"
                  style={{ 
                    backgroundColor: '#DEF2F1',
                    borderColor: '#3AAFA9'
                  }}
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <i className="fas fa-info-circle" style={{ color: '#17252A' }}></i>
                    <h4 className="font-semibold" style={{ color: '#17252A' }}>What happens next?</h4>
                  </div>
                  <ul className="text-sm space-y-1" style={{ color: '#17252A' }}>
                    <li className="flex items-center space-x-2">
                      <i className="fas fa-arrow-right text-xs"></i>
                      <span>Your complaint will be automatically routed to the relevant department</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <i className="fas fa-arrow-right text-xs"></i>
                      <span>You'll receive a tracking ID via email/SMS</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <i className="fas fa-arrow-right text-xs"></i>
                      <span>Updates will be sent as the complaint progresses</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <i className="fas fa-arrow-right text-xs"></i>
                      <span>Expected response time: 24-48 hours</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* Navigation Buttons - FIXED CONTRAST */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`px-6 py-3 font-semibold rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  currentStep === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'hover:shadow-md border-2'
                }`}
                style={{
                  backgroundColor: currentStep !== 1 ? '#DEF2F1' : undefined,
                  color: currentStep !== 1 ? '#17252A' : undefined,
                  borderColor: currentStep !== 1 ? '#3AAFA9' : undefined
                }}
              >
                <i className="fas fa-arrow-left"></i>
                <span>Previous</span>
              </button>
              
              {currentStep < 4 ? (
                <button
                  onClick={nextStep}
                  disabled={
                    (currentStep === 1 && (!formData.title || !formData.category || !formData.location)) ||
                    (currentStep === 2 && !formData.description)
                  }
                  className="px-6 py-3 text-white font-semibold rounded-xl transform hover:scale-105 hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center space-x-2"
                  style={{ background: `linear-gradient(to right, #2B7A78, #3AAFA9)` }}
                >
                  <span>Next Step</span>
                  <i className="fas fa-arrow-right"></i>
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-8 py-3 text-white font-bold rounded-xl transform hover:scale-105 hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  style={{ background: `linear-gradient(to right, #17252A, #2B7A78)` }}
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <i className="fas fa-spinner animate-spin"></i>
                      <span>Submitting...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <i className="fas fa-paper-plane"></i>
                      <span>Submit Complaint</span>
                    </div>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
