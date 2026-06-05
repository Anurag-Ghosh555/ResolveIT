const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Department name is required'],
    trim: true,
    unique: true,
    minlength: [3, 'Department name must be at least 3 characters'],
    maxlength: [100, 'Department name cannot exceed 100 characters']
  },
  
  code: {
    type: String,
    required: [true, 'Department code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    match: [/^[A-Z0-9]{3,10}$/, 'Department code must be 3-10 uppercase alphanumeric characters']
  },
  
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  // Contact Information
  contactInfo: {
    email: {
      type: String,
      required: [true, 'Department email is required'],
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address'
      ]
    },
    
    phone: {
      type: String,
      required: [true, 'Department phone is required'],
      trim: true,
      match: [/^[+]?[\d\s\-\(\)]{10,15}$/, 'Please provide a valid phone number']
    },
    
    address: {
      street: String,
      city: {
        type: String,
        required: [true, 'City is required']
      },
      state: String,
      pincode: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    },
    
    website: {
      type: String,
      trim: true,
      match: [/^https?:\/\/.+/, 'Please provide a valid website URL']
    }
  },
  
  // Categories this department handles
  categories: [{
    type: String,
    enum: ['roads', 'water', 'electricity', 'sanitation', 'safety', 'other']
  }],
  
  // Priority levels this department handles
  priorityLevels: [{
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: ['low', 'medium', 'high', 'critical']
  }],
  
  // Geographic coverage
  serviceAreas: [{
    city: String,
    districts: [String],
    pincodes: [String]
  }],
  
  // Department Head/Officials
  head: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  officials: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['head', 'senior_official', 'official', 'clerk'],
      default: 'official'
    },
    permissions: [{
      type: String,
      enum: ['view', 'assign', 'update', 'resolve', 'escalate', 'manage']
    }],
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Working hours
  workingHours: {
    monday: { start: String, end: String, isOpen: { type: Boolean, default: true } },
    tuesday: { start: String, end: String, isOpen: { type: Boolean, default: true } },
    wednesday: { start: String, end: String, isOpen: { type: Boolean, default: true } },
    thursday: { start: String, end: String, isOpen: { type: Boolean, default: true } },
    friday: { start: String, end: String, isOpen: { type: Boolean, default: true } },
    saturday: { start: String, end: String, isOpen: { type: Boolean, default: false } },
    sunday: { start: String, end: String, isOpen: { type: Boolean, default: false } }
  },
  
  // Performance Metrics
  statistics: {
    totalComplaints: {
      type: Number,
      default: 0
    },
    resolvedComplaints: {
      type: Number,
      default: 0
    },
    pendingComplaints: {
      type: Number,
      default: 0
    },
    averageResolutionTime: {
      type: Number, // in hours
      default: 0
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  
  // Configuration
  autoAssignment: {
    enabled: {
      type: Boolean,
      default: true
    },
    rules: [{
      condition: String, // e.g., "category === 'roads'"
      action: String     // e.g., "assign_to_official"
    }]
  },
  
  // SLA (Service Level Agreement)
  sla: {
    responseTime: {
      type: Number, // in hours
      default: 24
    },
    resolutionTime: {
      critical: { type: Number, default: 4 },   // hours
      high: { type: Number, default: 24 },      // hours
      medium: { type: Number, default: 72 },    // hours
      low: { type: Number, default: 168 }       // hours (1 week)
    }
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Templates for responses
  responseTemplates: [{
    name: String,
    subject: String,
    message: String,
    useCase: String // e.g., "acknowledgment", "resolution", "escalation"
  }],
  
  // Budget and Resources
  budget: {
    annual: Number,
    allocated: Number,
    spent: Number,
    currency: {
      type: String,
      default: 'INR'
    }
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for resolution rate
departmentSchema.virtual('resolutionRate').get(function() {
  if (this.statistics.totalComplaints === 0) return 0;
  return Math.round((this.statistics.resolvedComplaints / this.statistics.totalComplaints) * 100);
});

// Virtual for current workload
departmentSchema.virtual('currentWorkload').get(function() {
  return this.statistics.pendingComplaints;
});

// Virtual for full address
departmentSchema.virtual('fullAddress').get(function() {
  if (!this.contactInfo.address) return '';
  const { street, city, state, pincode } = this.contactInfo.address;
  return [street, city, state, pincode].filter(Boolean).join(', ');
});

// Indexes
departmentSchema.index({ code: 1 });
departmentSchema.index({ name: 1 });
departmentSchema.index({ categories: 1 });
departmentSchema.index({ 'contactInfo.address.city': 1 });
departmentSchema.index({ isActive: 1 });

// Middleware to set default working hours
departmentSchema.pre('save', function(next) {
  if (this.isNew && !this.workingHours.monday.start) {
    const defaultHours = { start: '09:00', end: '17:00', isOpen: true };
    const weekendHours = { start: '09:00', end: '13:00', isOpen: false };
    
    this.workingHours = {
      monday: defaultHours,
      tuesday: defaultHours,
      wednesday: defaultHours,
      thursday: defaultHours,
      friday: defaultHours,
      saturday: weekendHours,
      sunday: weekendHours
    };
  }
  next();
});

// Methods
departmentSchema.methods.addOfficial = function(userId, role = 'official', permissions = ['view', 'update']) {
  // Check if user is already an official
  const existingOfficial = this.officials.find(official => 
    official.user.toString() === userId.toString()
  );
  
  if (!existingOfficial) {
    this.officials.push({
      user: userId,
      role,
      permissions
    });
  }
  
  return this.save();
};

departmentSchema.methods.removeOfficial = function(userId) {
  this.officials = this.officials.filter(official => 
    official.user.toString() !== userId.toString()
  );
  return this.save();
};

departmentSchema.methods.updateStatistics = function(complaintData) {
  const { status } = complaintData;
  
  if (status === 'resolved') {
    this.statistics.resolvedComplaints += 1;
    this.statistics.pendingComplaints = Math.max(0, this.statistics.pendingComplaints - 1);
  } else if (status === 'in_progress') {
    this.statistics.pendingComplaints += 1;
  }
  
  this.statistics.totalComplaints += 1;
  this.statistics.lastUpdated = new Date();
  
  return this.save();
};

departmentSchema.methods.canHandleCategory = function(category) {
  return this.categories.includes(category);
};

departmentSchema.methods.getOfficialsByRole = function(role) {
  return this.officials.filter(official => official.role === role);
};

departmentSchema.methods.isWithinServiceArea = function(city, pincode) {
  return this.serviceAreas.some(area => {
    const cityMatch = area.city && area.city.toLowerCase() === city.toLowerCase();
    const pincodeMatch = area.pincodes && area.pincodes.includes(pincode);
    return cityMatch || pincodeMatch;
  });
};

// Static methods
departmentSchema.statics.findByCategory = function(category) {
  return this.find({ 
    categories: category,
    isActive: true 
  });
};

departmentSchema.statics.findByCity = function(city) {
  return this.find({ 
    'contactInfo.address.city': new RegExp(city, 'i'),
    isActive: true 
  });
};

departmentSchema.statics.findActive = function() {
  return this.find({ isActive: true }).populate('head officials.user');
};

module.exports = mongoose.model('Department', departmentSchema);
