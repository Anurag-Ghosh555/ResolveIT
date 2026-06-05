const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('department', 'name code')
      .select('-password');

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          address: user.address,
          avatar: user.avatar,
          isVerified: user.isVerified,
          complaintsSubmitted: user.complaintsSubmitted,
          complaintsResolved: user.complaintsResolved,
          reputation: user.reputation,
          successRate: user.successRate,
          notifications: user.notifications,
          department: user.department,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user profile',
      error: error.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const allowedUpdates = ['name', 'phone', 'address', 'notifications'];
    const updates = {};

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Handle avatar upload
    if (req.file) {
      updates.avatar = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user
      }
    });

  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user profile',
      error: error.message
    });
  }
};

// @desc    Get user's complaints
// @route   GET /api/users/complaints
// @access  Private
const getUserComplaints = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { reportedBy: req.user._id };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const complaints = await Complaint.find(filter)
      .populate('assignedTo', 'name code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Complaint.countDocuments(filter);

    // Transform data for frontend
    const transformedComplaints = complaints.map(complaint => ({
      id: complaint._id,
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      status: complaint.status,
      priority: complaint.priority,
      trackingId: complaint.trackingId,
      location: complaint.location,
      assignedTo: complaint.assignedTo?.name,
      upvotes: complaint.upvoteCount || 0,
      createdAt: complaint.createdAt,
      estimatedResolutionDate: complaint.estimatedResolutionDate,
      actualResolutionDate: complaint.actualResolutionDate,
      daysSinceSubmission: complaint.daysSinceSubmission,
      resolutionDays: complaint.resolutionDays
    }));

    res.json({
      success: true,
      data: {
        complaints: transformedComplaints,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / parseInt(limit)),
          count: complaints.length,
          totalDocuments: total
        },
        summary: {
          total: await Complaint.countDocuments({ reportedBy: req.user._id }),
          pending: await Complaint.countDocuments({ reportedBy: req.user._id, status: 'pending' }),
          inProgress: await Complaint.countDocuments({ reportedBy: req.user._id, status: 'in_progress' }),
          resolved: await Complaint.countDocuments({ reportedBy: req.user._id, status: 'resolved' })
        }
      }
    });

  } catch (error) {
    console.error('Error fetching user complaints:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user complaints',
      error: error.message
    });
  }
};

// @desc    Get user's notifications
// @route   GET /api/users/notifications
// @access  Private
const getUserNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    
    const filter = { recipient: req.user._id };
    if (unreadOnly === 'true') filter.isRead = false;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const notifications = await Notification.find(filter)
      .populate('relatedEntity.entityId')
      .populate('metadata.actionBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({ 
      recipient: req.user._id, 
      isRead: false 
    });

    res.json({
      success: true,
      data: {
        notifications,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / parseInt(limit)),
          count: notifications.length,
          totalDocuments: total
        },
        unreadCount
      }
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching notifications',
      error: error.message
    });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await notification.markAsRead();

    res.json({
      success: true,
      message: 'Notification marked as read'
    });

  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking notification as read',
      error: error.message
    });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserComplaints,
  getUserNotifications,
  markNotificationAsRead
};
