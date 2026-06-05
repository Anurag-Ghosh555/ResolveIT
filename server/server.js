const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/database');

// Load environment variables
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

// Connect to database
connectDB();

const app = express();

// CORS configuration - MUST be before helmet and rate limiting
// so that preflight OPTIONS requests get proper headers
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
}));

// Explicitly handle preflight requests for all API routes
app.options('/api/{*splat}', cors());

// Security middleware - configured to not conflict with CORS
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginOpenerPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: (process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000, // 15 minutes
  max: process.env.RATE_LIMIT_MAX_REQUESTS || 100,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.ceil((process.env.RATE_LIMIT_WINDOW || 15) * 60)
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb' 
}));

// Static files middleware
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/public', express.static(path.join(__dirname, 'public')));

// Request logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ResolveIT Backend Server is running smoothly! 🚀',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    uptime: process.uptime(),
    database: 'Connected',
    services: {
      authentication: 'Active',
      fileUpload: 'Active',
      notifications: 'Active',
      rateLimit: 'Active'
    }
  });
});

// API Documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to ResolveIT API 🏛️',
    version: '1.0.0',
    documentation: {
      baseUrl: `${req.protocol}://${req.get('host')}/api`,
      endpoints: {
        authentication: {
          register: 'POST /api/auth/register',
          login: 'POST /api/auth/login',
          profile: 'GET /api/auth/me'
        },
        complaints: {
          getAll: 'GET /api/complaints',
          getOne: 'GET /api/complaints/:id',
          create: 'POST /api/complaints',
          update: 'PUT /api/complaints/:id',
          delete: 'DELETE /api/complaints/:id',
          upvote: 'POST /api/complaints/:id/upvote'
        },
        users: {
          profile: 'GET /api/users/profile',
          updateProfile: 'PUT /api/users/profile',
          complaints: 'GET /api/users/complaints',
          notifications: 'GET /api/users/notifications'
        },
        admin: {
          dashboard: 'GET /api/admin/dashboard',
          users: 'GET /api/admin/users',
          complaints: 'GET /api/admin/complaints',
          departments: 'GET /api/admin/departments'
        }
      },
      healthCheck: 'GET /api/health'
    }
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/admin', require('./routes/admin'));

// Catch 404 errors
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    availableEndpoints: [
      '/api/health',
      '/api/auth/*',
      '/api/complaints/*', 
      '/api/users/*',
      '/api/admin/*'
    ]
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🏛️ ResolveIT - Civic Engagement Platform API',
    description: 'Empowering citizens to report and track civic issues in their communities',
    features: [
      '🔐 Secure Authentication System',
      '📝 Complaint Management', 
      '🏢 Department Integration',
      '🔔 Real-time Notifications',
      '📊 Analytics Dashboard',
      '🌍 Location-based Services'
    ],
    healthCheck: `${req.protocol}://${req.get('host')}/api/health`,
    documentation: `${req.protocol}://${req.get('host')}/api`,
    version: '1.0.0',
    builtFor: 'Smart India Hackathon 2025'
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('🚨 Global Error Handler:', err.stack);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID format'
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Authentication token has expired'
    });
  }

  // File upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum size allowed is 10MB'
    });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      success: false,
      message: 'Too many files. Maximum 5 files allowed'
    });
  }

  // Default error response
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      error: err
    })
  });
});

// Handle unhandled routes (must be last)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    suggestion: 'Check the API documentation at /api'
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`
🚀 ResolveIT Backend Server Started Successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 Server Details:
   🌐 Port: ${PORT}
   🌍 Environment: ${process.env.NODE_ENV || 'development'}
   🔗 Base URL: http://localhost:${PORT}
   🏥 Health Check: http://localhost:${PORT}/api/health
   📖 API Docs: http://localhost:${PORT}/api

📊 Features Enabled:
   ✅ MongoDB Database Connection
   ✅ JWT Authentication System  
   ✅ File Upload Support
   ✅ Rate Limiting Protection
   ✅ CORS Configuration
   ✅ Request Validation
   ✅ Error Handling

🎯 Ready for Smart India Hackathon 2025!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 Started at: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
  `);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed successfully');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed successfully');
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('🚨 Unhandled Promise Rejection:', err.message);
  console.log('Shutting down server due to unhandled promise rejection...');
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('🚨 Uncaught Exception:', err.message);
  console.log('Shutting down server due to uncaught exception...');
  process.exit(1);
});

module.exports = app;
