import { useState } from 'react'

export default function Filters({ areas, types, depts, sel, onChange }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const filterSections = [
    {
      title: 'Area',
      key: 'area',
      options: areas,
      icon: '📍',
      selected: sel.area
    },
    {
      title: 'Issue Type',
      key: 'type', 
      options: types,
      icon: '🏷️',
      selected: sel.type
    },
    {
      title: 'Department',
      key: 'dept',
      options: depts,
      icon: '🏢',
      selected: sel.dept
    }
  ]

  const clearAllFilters = () => {
    onChange('area', '')
    onChange('type', '')
    onChange('dept', '')
  }

  const activeFiltersCount = [sel.area, sel.type, sel.dept].filter(Boolean).length

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div 
              className="p-2 rounded-xl text-2xl"
              style={{ backgroundColor: '#DEF2F1' }}
            >
              🔍
            </div>
            <div>
              <h2 
                className="text-xl font-bold"
                style={{ color: '#17252A' }}
              >
                Filter Issues
              </h2>
              <p className="text-sm text-gray-600">
                {activeFiltersCount > 0 ? `${activeFiltersCount} filter(s) active` : 'No filters applied'}
              </p>
            </div>
          </div>
          
          {activeFiltersCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 hover:shadow-md transform hover:scale-105"
              style={{ 
                backgroundColor: '#DEF2F1', 
                color: '#17252A'
              }}
            >
              Clear All
            </button>
          )}
        </div>

        {/* Active Filters Display */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2">
            {sel.area && (
              <span 
                className="px-3 py-1 text-sm font-semibold rounded-full text-white flex items-center space-x-1"
                style={{ backgroundColor: '#2B7A78' }}
              >
                <span>📍 {sel.area}</span>
                <button 
                  onClick={() => onChange('area', '')}
                  className="ml-1 text-white/80 hover:text-white"
                >
                  ×
                </button>
              </span>
            )}
            {sel.type && (
              <span 
                className="px-3 py-1 text-sm font-semibold rounded-full text-white flex items-center space-x-1"
                style={{ backgroundColor: '#3AAFA9' }}
              >
                <span>🏷️ {sel.type}</span>
                <button 
                  onClick={() => onChange('type', '')}
                  className="ml-1 text-white/80 hover:text-white"
                >
                  ×
                </button>
              </span>
            )}
            {sel.dept && (
              <span 
                className="px-3 py-1 text-sm font-semibold rounded-full text-white flex items-center space-x-1"
                style={{ backgroundColor: '#17252A' }}
              >
                <span>🏢 {sel.dept}</span>
                <button 
                  onClick={() => onChange('dept', '')}
                  className="ml-1 text-white/80 hover:text-white"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Filter Sections - FIXED CONTRAST */}
      {filterSections.map((section, index) => (
        <div 
          key={section.key} 
          className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden"
        >
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <span className="text-xl">{section.icon}</span>
              <h3 
                className="text-lg font-semibold"
                style={{ color: '#17252A' }}
              >
                {section.title}
              </h3>
              {section.selected && (
                <span 
                  className="px-2 py-1 text-xs font-semibold rounded-full text-white"
                  style={{ backgroundColor: '#3AAFA9' }}
                >
                  Selected
                </span>
              )}
            </div>

            <div className="space-y-2">
              {/* Clear option - FIXED */}
              <button
                onClick={() => onChange(section.key, '')}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  !section.selected 
                    ? 'shadow-md border-2 transform scale-105' 
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
                style={{
                  backgroundColor: !section.selected ? '#DEF2F1' : undefined,
                  color: !section.selected ? '#17252A' : undefined,
                  borderColor: !section.selected ? '#3AAFA9' : undefined
                }}
              >
                All {section.title}s
              </button>

              {/* Filter options - FIXED */}
              {section.options.map((option, optIndex) => (
                <button
                  key={optIndex}
                  onClick={() => onChange(section.key, option)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                    section.selected === option
                      ? 'shadow-md transform scale-105 border-2'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100 hover:shadow-sm'
                  }`}
                  style={{
                    backgroundColor: section.selected === option ? '#3AAFA9' : undefined,
                    color: section.selected === option ? 'white' : undefined,
                    borderColor: section.selected === option ? '#2B7A78' : undefined
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Quick Actions */}
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 p-6">
        <h3 
          className="text-lg font-semibold mb-4 flex items-center space-x-2"
          style={{ color: '#17252A' }}
        >
          <span>⚡</span>
          <span>Quick Actions</span>
        </h3>
        
        <div className="space-y-3">
          <button 
            className="w-full p-3 text-white font-semibold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
            style={{ background: `linear-gradient(to r, #17252A, #2B7A78)` }}
          >
            <span className="flex items-center justify-center space-x-2">
              <span>📝</span>
              <span>Report New Issue</span>
            </span>
          </button>
          
          <button 
            className="w-full p-3 font-semibold rounded-xl transition-all duration-300 hover:shadow-md transform hover:scale-105"
            style={{ 
              backgroundColor: '#DEF2F1', 
              color: '#17252A' 
            }}
          >
            <span className="flex items-center justify-center space-x-2">
              <span>🗺️</span>
              <span>View on Map</span>
            </span>
          </button>
          
          <button 
            className="w-full p-3 font-semibold rounded-xl transition-all duration-300 hover:shadow-md transform hover:scale-105"
            style={{ 
              backgroundColor: '#DEF2F1', 
              color: '#17252A' 
            }}
          >
            <span className="flex items-center justify-center space-x-2">
              <span>📊</span>
              <span>Analytics</span>
            </span>
          </button>
        </div>
      </div>

      {/* Filter Stats */}
      <div 
        className="rounded-2xl p-4 text-center border-2"
        style={{ 
          backgroundColor: '#DEF2F1',
          borderColor: '#3AAFA9'
        }}
      >
        <div 
          className="text-sm font-semibold mb-1"
          style={{ color: '#17252A' }}
        >
          📊 Filter Statistics
        </div>
        <div 
          className="text-xs font-medium"
          style={{ color: '#2B7A78' }}
        >
          {activeFiltersCount > 0 
            ? `Showing filtered results from ${areas.length} areas, ${types.length} types, ${depts.length} departments`
            : `${areas.length} areas • ${types.length} types • ${depts.length} departments`
          }
        </div>
      </div>
    </div>
  )
}
