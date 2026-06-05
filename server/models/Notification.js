const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  // Recipient Information
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient is required']
  },
  
  // Notification Content
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  
  // Notification Type
  type: {
    type: String,
    required: [true, 'Notification type is required'],
    enum: {
      values: [
        'complaint_submitted',
        'complaint_assigned',
        'complaint_updated',
        'complaint_resolved',
        'complaint_rejected',
        'complaint_escalated',
        'complaint_upvoted',
        'account_verified',
        'password_reset',
        'system_maintenance',
        'department_message',
        'reminder',
        'achievement',
        'general'
      ],
      message: 'Invalid notification type'
    }
  },
  
  // Priority Level
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Related Entity (optional)
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['complaint', 'user', 'department', 'system']
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'relatedEntity.entityType'
    }
  },
  
  // Delivery Channels
  channels: {
    push: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      delivered: { type: Boolean, default: false },
      deliveredAt: Date,
      error: String
    },
    email: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      delivered: { type: Boolean, default: false },
      deliveredAt: Date,
      error: String
    },
    sms: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      delivered: { type: Boolean, default: false },
      deliveredAt: Date,
      error: String
    },
    inApp: {
      sent: { type: Boolean, default: true },
      sentAt: { type: Date, default: Date.now }
    }
  },
  
  // Status Tracking
  status: {
    type: String,
    enum: ['pending', 'sent', 'delivered', 'read', 'failed'],
    default: 'pending'
  },
  
  isRead: {
    type: Boolean,
    default: false
  },
  
  readAt: Date,
  
  // Action Information (for actionable notifications)
  action: {
    type: {
      type: String,
      enum: ['link', 'button', 'form', 'none'],
      default: 'none'
    },
    label: String,
    url: String,
    data: mongoose.Schema.Types.Mixed // Additional action data
  },
  
  // Metadata
  metadata: {
    complaintId: String,
    trackingId: String,
    departmentCode: String,
    category: String,
    originalMessage: String, // For message updates
    actionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Scheduling
  scheduledFor: Date, // For scheduled notifications
  
  // Expiry
  expiresAt: Date,
  
  // Batch Information (for bulk notifications)
  batchId: String,
  
  // Template Information
  template: {
    name: String,
    version: String,
    variables: mongoose.Schema.Types.Mixed
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for time since creation
notificationSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
});

// Virtual for delivery status summary
notificationSchema.virtual('deliveryStatus').get(function() {
  const channels = this.channels;
  const delivered = [];
  const failed = [];
  
  Object.keys(channels).forEach(channel => {
    if (channels[channel].sent) {
      if (channels[channel].delivered || channel === 'inApp') {
        delivered.push(channel);
      } else if (channels[channel].error) {
        failed.push(channel);
      }
    }
  });
  
  return { delivered, failed };
});

// Indexes
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ status: 1 });
notificationSchema.index({ isRead: 1 });
notificationSchema.index({ priority: 1 });
notificationSchema.index({ scheduledFor: 1 });
notificationSchema.index({ expiresAt: 1 });
notificationSchema.index({ batchId: 1 });

// TTL index for expiry
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Middleware to set expiry date
notificationSchema.pre('save', function(next) {
  // Set default expiry to 30 days if not set
  if (this.isNew && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  }
  next();
});

// Methods
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  this.status = 'read';
  return this.save();
};

notificationSchema.methods.markChannelAsSent = function(channel) {
  if (this.channels[channel]) {
    this.channels[channel].sent = true;
    this.channels[channel].sentAt = new Date();
    
    // Update overall status
    const allSent = Object.keys(this.channels).every(ch => 
      !this.channels[ch] || this.channels[ch].sent
    );
    
    if (allSent && this.status === 'pending') {
      this.status = 'sent';
    }
  }
  return this.save();
};

notificationSchema.methods.markChannelAsDelivered = function(channel) {
  if (this.channels[channel]) {
    this.channels[channel].delivered = true;
    this.channels[channel].deliveredAt = new Date();
    
    // Update overall status
    if (this.status === 'sent') {
      this.status = 'delivered';
    }
  }
  return this.save();
};

notificationSchema.methods.markChannelAsFailed = function(channel, error) {
  if (this.channels[channel]) {
    this.channels[channel].error = error;
    
    // Check if all channels failed
    const allFailed = Object.keys(this.channels).every(ch => 
      this.channels[ch].error || !this.channels[ch]
    );
    
    if (allFailed) {
      this.status = 'failed';
    }
  }
  return this.save();
};

// Static methods
notificationSchema.statics.findUnreadByUser = function(userId, limit = 10) {
  return this.find({ 
    recipient: userId, 
    isRead: false 
  })
  .sort({ createdAt: -1 })
  .limit(limit)
  .populate('relatedEntity.entityId');
};

notificationSchema.statics.findByType = function(type, userId, limit = 20) {
  return this.find({ 
    recipient: userId,
    type 
  })
  .sort({ createdAt: -1 })
  .limit(limit);
};

notificationSchema.statics.createComplaintNotification = function(type, recipient, complaint, actionBy) {
  const titles = {
    complaint_submitted: '✅ Complaint Submitted Successfully',
    complaint_assigned: '👥 Complaint Assigned to Department',
    complaint_updated: '📝 Complaint Status Updated',
    complaint_resolved: '🎉 Complaint Resolved',
    complaint_rejected: '❌ Complaint Rejected',
    complaint_upvoted: '👍 Your Complaint Received Support'
  };
  
  const messages = {
    complaint_submitted: `Your complaint "${complaint.title}" has been submitted and assigned tracking ID: ${complaint.trackingId}`,
    complaint_assigned: `Your complaint "${complaint.title}" has been assigned to ${complaint.assignedTo?.name || 'relevant department'}`,
    complaint_updated: `There's an update on your complaint "${complaint.title}"`,
    complaint_resolved: `Great news! Your complaint "${complaint.title}" has been resolved`,
    complaint_rejected: `Your complaint "${complaint.title}" has been reviewed and rejected`,
    complaint_upvoted: `Your complaint "${complaint.title}" received community support`
  };
  
  return this.create({
    recipient,
    type,
    title: titles[type],
    message: messages[type],
    priority: type.includes('resolved') ? 'high' : 'medium',
    relatedEntity: {
      entityType: 'complaint',
      entityId: complaint._id
    },
    metadata: {
      complaintId: complaint._id,
      trackingId: complaint.trackingId,
      category: complaint.category,
      actionBy
    },
    action: {
      type: 'link',
      label: 'View Complaint',
      url: `/dashboard/complaints/${complaint._id}`
    }
  });
};

notificationSchema.statics.createBulkNotifications = function(notifications) {
  const batchId = new mongoose.Types.ObjectId();
  
  const notificationsWithBatch = notifications.map(notification => ({
    ...notification,
    batchId: batchId.toString()
  }));
  
  return this.insertMany(notificationsWithBatch);
};

notificationSchema.statics.findPendingForDelivery = function(channel, limit = 100) {
  const query = {};
  query[`channels.${channel}.sent`] = false;
  query.status = { $in: ['pending', 'sent'] };
  query.scheduledFor = { $lte: new Date() };
  
  return this.find(query)
    .populate('recipient')
    .limit(limit)
    .sort({ priority: -1, createdAt: 1 });
};

module.exports = mongoose.model('Notification', notificationSchema);
