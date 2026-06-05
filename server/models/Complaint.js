const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  // Basic Information
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [10, 'Title must be at least 10 characters'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: [20, 'Description must be at least 20 characters'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  
  // Category and Classification
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['roads', 'water', 'electricity', 'sanitation', 'safety', 'other'],
      message: 'Category must be roads, water, electricity, sanitation, safety, or other'
    }
  },
  
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high', 'critical'],
      message: 'Priority must be low, medium, high, or critical'
    },
    default: 'medium'
  },
  
  // Status Tracking
  status: {
    type: String,
    enum: {
      values: ['pending', 'in_progress', 'resolved', 'rejected', 'closed'],
      message: 'Status must be pending, in_progress, resolved, rejected, or closed'
    },
    default: 'pending'
  },
  
  // Location Information
  location: {
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    pincode: {
      type: String,
      trim: true
    },
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    }
  },
  
  // User Information
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Reporter is required']
  },
  
  isAnonymous: {
    type: Boolean,
    default: false
  },
  
  contactMethod: {
    type: String,
    enum: ['email', 'phone', 'both', 'none'],
    default: 'email'
  },
  
  // Department Assignment
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  
  assignedOfficials: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Evidence/Attachments
  images: [{
    url: String,
    publicId: String, // Cloudinary public ID
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  documents: [{
    url: String,
    filename: String,
    publicId: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Community Engagement
  upvotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    upvotedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  upvoteCount: {
    type: Number,
    default: 0
  },
  
  // Comments/Updates
  updates: [{
    message: {
      type: String,
      required: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isPublic: {
      type: Boolean,
      default: true
    },
    attachments: [{
      url: String,
      filename: String
    }]
  }],
  
  // Tracking Information
  trackingId: {
    type: String,
    unique: true
  },
  
  estimatedResolutionDate: Date,
  actualResolutionDate: Date,
  
  // Escalation
  escalationLevel: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  
  escalationReason: String,
  
  // Feedback
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedAt: Date
  },
  
  // Visibility
  isPublic: {
    type: Boolean,
    default: true
  },
  
  tags: [String],
  
  // Analytics
  viewCount: {
    type: Number,
    default: 0
  },
  
  lastViewed: Date

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for days since submission
complaintSchema.virtual('daysSinceSubmission').get(function() {
  return Math.ceil((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Virtual for resolution time (if resolved)
complaintSchema.virtual('resolutionDays').get(function() {
  if (!this.actualResolutionDate) return null;
  return Math.ceil((this.actualResolutionDate - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Virtual for full location
complaintSchema.virtual('fullLocation').get(function() {
  const { address, city, state, pincode } = this.location;
  return [address, city, state, pincode].filter(Boolean).join(', ');
});

// Indexes for better performance
complaintSchema.index({ status: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ priority: 1 });
complaintSchema.index({ reportedBy: 1 });
complaintSchema.index({ assignedTo: 1 });
complaintSchema.index({ trackingId: 1 });
complaintSchema.index({ 'location.city': 1 });
complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ upvoteCount: -1 });

// Fixed trackingId generation
complaintSchema.pre('save', function(next) {
  if (this.isNew && !this.trackingId) {
    const year = new Date().getFullYear();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const timestamp = Date.now().toString().slice(-4); // Last 4 digits of timestamp
    this.trackingId = `RIT${year}${random}${timestamp}`;
  }
  next();
});

// Update upvote count when upvotes array changes
complaintSchema.pre('save', function(next) {
  this.upvoteCount = this.upvotes.length;
  next();
});

// Methods
complaintSchema.methods.addUpvote = function(userId) {
  // Check if user already upvoted
  const existingUpvote = this.upvotes.find(upvote => 
    upvote.user.toString() === userId.toString()
  );
  
  if (!existingUpvote) {
    this.upvotes.push({ user: userId });
    this.upvoteCount = this.upvotes.length;
  }
  
  return this.save();
};

complaintSchema.methods.removeUpvote = function(userId) {
  this.upvotes = this.upvotes.filter(upvote => 
    upvote.user.toString() !== userId.toString()
  );
  this.upvoteCount = this.upvotes.length;
  return this.save();
};

complaintSchema.methods.addUpdate = function(message, updatedBy, isPublic = true) {
  this.updates.push({
    message,
    updatedBy,
    isPublic,
    timestamp: new Date()
  });
  return this.save();
};

complaintSchema.methods.assignToDepartment = function(departmentId) {
  this.assignedTo = departmentId;
  this.status = 'in_progress';
  return this.save();
};

complaintSchema.methods.markResolved = function(resolutionMessage, resolvedBy) {
  this.status = 'resolved';
  this.actualResolutionDate = new Date();
  
  if (resolutionMessage) {
    this.addUpdate(resolutionMessage, resolvedBy);
  }
  
  return this.save();
};

// Static methods
complaintSchema.statics.findByStatus = function(status) {
  return this.find({ status }).populate('reportedBy', 'name email').populate('assignedTo');
};

complaintSchema.statics.findByCategory = function(category) {
  return this.find({ category }).populate('reportedBy', 'name email');
};

complaintSchema.statics.findInCity = function(city) {
  return this.find({ 
    'location.city': new RegExp(city, 'i') 
  }).populate('reportedBy', 'name email');
};

complaintSchema.statics.findByPriority = function(priority) {
  return this.find({ priority }).populate('reportedBy', 'name email');
};

module.exports = mongoose.model('Complaint', complaintSchema);
