export default function ComplaintCard({ c, onUp }) {
  return (
    <div className="group bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200/50 hover:border-teal-300/50 transform hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
      {/* Animated background gradient - Changed to teal */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(to bottom right, rgba(222, 242, 241, 0.5), rgba(58, 175, 169, 0.5))`
        }}
      ></div>
      
      <div className="relative z-10 flex justify-between items-start space-x-4">
        <div className="flex-1 space-y-3">
          {/* Status badges with teal animation */}
          <div className="flex flex-wrap gap-2">
            {[c.area, c.type, c.dept].map((tag, index) => (
              <span
                key={index}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-300 transform hover:scale-110`}
                style={{
                  backgroundColor: index === 0 ? '#DEF2F1' : 
                                  index === 1 ? 'rgba(58, 175, 169, 0.2)' : 
                                  'rgba(43, 122, 120, 0.2)',
                  color: index === 0 ? '#17252A' :
                         index === 1 ? '#2B7A78' :
                         '#17252A'
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Animated title - Changed hover color to teal */}
          <h3 
            className="text-lg font-bold text-gray-800 transition-colors duration-300 transform group-hover:translate-x-1"
            style={{
              color: '#17252A'
            }}
            onMouseEnter={(e) => e.target.style.color = '#2B7A78'}
            onMouseLeave={(e) => e.target.style.color = '#17252A'}
          >
            {c.title}
          </h3>

          <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
            {c.body}
          </p>

          {/* Progress bar animation - Changed to teal gradient */}
          <div className="w-full bg-gray-200 rounded-full h-1 overflow-hidden">
            <div 
              className="h-full rounded-full transform -translate-x-full group-hover:translate-x-0 transition-transform duration-1000"
              style={{
                background: `linear-gradient(to right, #2B7A78, #3AAFA9)`
              }}
            ></div>
          </div>
        </div>

        {/* Animated upvote button - Changed to teal gradients */}
        <div className="flex flex-col items-center space-y-2">
          <button
            onClick={() => onUp(c.id)}
            className={`relative p-3 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:rotate-12 ${
              c.upvoted
                ? 'text-white shadow-lg'
                : 'bg-gray-100 hover:text-white text-gray-700'
            }`}
            style={{
              background: c.upvoted 
                ? `linear-gradient(to right, #17252A, #2B7A78)` 
                : undefined
            }}
            onMouseEnter={(e) => {
              if (!c.upvoted) {
                e.target.style.background = `linear-gradient(to right, #2B7A78, #3AAFA9)`;
              }
            }}
            onMouseLeave={(e) => {
              if (!c.upvoted) {
                e.target.style.background = '';
              }
            }}
          >
            <div className="absolute inset-0 bg-white/30 rounded-2xl scale-0 group-hover:scale-100 transition-transform duration-300"></div>
            <span className="relative text-lg font-bold">▲</span>
          </button>
          
          <div 
            className={`text-sm font-semibold px-2 py-1 rounded-full transition-all duration-300`}
            style={{
              backgroundColor: c.upvoted ? '#DEF2F1' : '#f3f4f6',
              color: c.upvoted ? '#17252A' : '#374151'
            }}
          >
            {c.votes}
          </div>
        </div>
      </div>

      {/* Floating particles effect - Changed to teal */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div 
          className="w-2 h-2 rounded-full animate-ping"
          style={{ backgroundColor: '#3AAFA9' }}
        ></div>
      </div>
    </div>
  )
}
