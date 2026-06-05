const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Department = require('../models/Department');
const Notification = require('../models/Notification');
const { validationResult } = require('express-validator');

// @desc    Get all complaints with filtering and pagination
// @route   GET /api/complaints
// @access  Public
const getComplaints = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      priority,
      city,
      area,
      dept,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (city) filter['location.city'] = new RegExp(city, 'i');
    
    // Map frontend filters to database fields
    if (area) filter['location.city'] = new RegExp(area, 'i');
    if (dept) {
      // Find department by name and filter by assigned department
      const department = await Department.findOne({ 
        name: new RegExp(dept, 'i') 
      });
      if (department) {
        filter.assignedTo = department._id;
      }
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get complaints with population
    const complaints = await Complaint.find(filter)
      .populate('reportedBy', 'name email isAnonymous')
      .populate('assignedTo', 'name code')
      .populate('upvotes.user', 'name')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Complaint.countDocuments(filter);

    // Transform data for frontend
    const transformedComplaints = complaints.map(complaint => ({
      id: complaint._id,
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      status: complaint.status,
      priority: complaint.priority,
      area: complaint.location.city,
      dept: complaint.assignedTo?.name || 'Public Works',
      author: complaint.isAnonymous ? 'Anonymous' : complaint.reportedBy?.name || 'Unknown',
      date: formatTimeAgo(complaint.createdAt),
      upvotes: complaint.upvoteCount || 0,
      trackingId: complaint.trackingId,
      location: complaint.location.address,
      images: complaint.images || [],
      updates: complaint.updates || []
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
        }
      }
    });

  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaints',
      error: error.message
    });
  }
};

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Public
const getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('reportedBy', 'name email phone address')
      .populate('assignedTo', 'name code contactInfo')
      .populate('assignedOfficials', 'name email role')
      .populate('upvotes.user', 'name')
      .populate('updates.updatedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Increment view count
    complaint.viewCount += 1;
    complaint.lastViewed = new Date();
    await complaint.save();

    res.json({
      success: true,
      data: {
        complaint: {
          id: complaint._id,
          title: complaint.title,
          description: complaint.description,
          category: complaint.category,
          status: complaint.status,
          priority: complaint.priority,
          location: complaint.location,
          reportedBy: complaint.isAnonymous ? null : complaint.reportedBy,
          isAnonymous: complaint.isAnonymous,
          assignedTo: complaint.assignedTo,
          trackingId: complaint.trackingId,
          images: complaint.images,
          upvotes: complaint.upvoteCount,
          updates: complaint.updates,
          createdAt: complaint.createdAt,
          estimatedResolutionDate: complaint.estimatedResolutionDate,
          actualResolutionDate: complaint.actualResolutionDate,
          feedback: complaint.feedback,
          viewCount: complaint.viewCount
        }
      }
    });

  } catch (error) {
    console.error('Error fetching complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint',
      error: error.message
    });
  }
};

// @desc    Create new complaint
// @route   POST /api/complaints
// @access  Private
const createComplaint = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      category,
      priority = 'medium',
      location,
      isAnonymous = false,
      contactMethod = 'email'
    } = req.body;

    // Handle uploaded images
    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        images.push({
          url: `/uploads/${file.filename}`,
          filename: file.originalname,
          uploadedAt: new Date()
        });
      });
    }

    // Find appropriate department based on category
    const department = await Department.findOne({ 
      categories: category,
      isActive: true 
    });

    // Create complaint
    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority,
      location,
      reportedBy: req.user._id,
      isAnonymous,
      contactMethod,
      images,
      assignedTo: department?._id,
      status: department ? 'in_progress' : 'pending'
    });

    // Update user complaint count
    await req.user.incrementComplaintCount();

    // Create notification for user
    await Notification.createComplaintNotification(
      'complaint_submitted',
      req.user._id,
      complaint,
      req.user._id
    );

    // Populate response data
    await complaint.populate('assignedTo', 'name code');

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: {
        complaint: {
          id: complaint._id,
          title: complaint.title,
          trackingId: complaint.trackingId,
          status: complaint.status,
          assignedTo: complaint.assignedTo?.name,
          estimatedResolutionDate: complaint.estimatedResolutionDate
        }
      }
    });

  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating complaint',
      error: error.message
    });
  }
};

// @desc    Update complaint
// @route   PUT /api/complaints/:id
// @access  Private
const updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Check if user owns the complaint or is admin/official
    if (complaint.reportedBy.toString() !== req.user._id.toString() && 
        !['admin', 'department_head', 'official'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this complaint'
      });
    }

    const allowedUpdates = req.user.role === 'citizen' 
      ? ['title', 'description', 'priority', 'location']
      : ['status', 'assignedTo', 'priority', 'estimatedResolutionDate'];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name code');

    res.json({
      success: true,
      message: 'Complaint updated successfully',
      data: {
        complaint: updatedComplaint
      }
    });

  } catch (error) {
    console.error('Error updating complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating complaint',
      error: error.message
    });
  }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private
const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Only complaint owner or admin can delete
    if (complaint.reportedBy.toString() !== req.user._id.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this complaint'
      });
    }

    await Complaint.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Complaint deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting complaint',
      error: error.message
    });
  }
};

// @desc    Upvote/Remove upvote from complaint
// @route   POST /api/complaints/:id/upvote
// @access  Private
const upvoteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Check if user already upvoted
    const existingUpvote = complaint.upvotes.find(
      upvote => upvote.user.toString() === req.user._id.toString()
    );

    let message;
    if (existingUpvote) {
      // Remove upvote
      await complaint.removeUpvote(req.user._id);
      message = 'Upvote removed successfully';
    } else {
      // Add upvote
      await complaint.addUpvote(req.user._id);
      message = 'Complaint upvoted successfully';
      
      // Notify complaint owner (if not anonymous and not self-upvote)
      if (!complaint.isAnonymous && 
          complaint.reportedBy.toString() !== req.user._id.toString()) {
        await Notification.createComplaintNotification(
          'complaint_upvoted',
          complaint.reportedBy,
          complaint,
          req.user._id
        );
      }
    }

    res.json({
      success: true,
      message,
      data: {
        upvoteCount: complaint.upvoteCount,
        userUpvoted: !existingUpvote
      }
    });

  } catch (error) {
    console.error('Error handling upvote:', error);
    res.status(500).json({
      success: false,
      message: 'Error handling upvote',
      error: error.message
    });
  }
};

// @desc    Add update to complaint
// @route   POST /api/complaints/:id/updates
// @access  Private (Admin/Official only)
const addComplaintUpdate = async (req, res) => {
  try {
    const { message, isPublic = true } = req.body;
    
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    await complaint.addUpdate(message, req.user._id, isPublic);

    // Notify complaint owner
    if (!complaint.isAnonymous) {
      await Notification.createComplaintNotification(
        'complaint_updated',
        complaint.reportedBy,
        complaint,
        req.user._id
      );
    }

    res.json({
      success: true,
      message: 'Update added successfully',
      data: {
        update: {
          message,
          updatedBy: req.user.name,
          timestamp: new Date(),
          isPublic
        }
      }
    });

  } catch (error) {
    console.error('Error adding complaint update:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding complaint update',
      error: error.message
    });
  }
};

// Helper function to format time ago
const formatTimeAgo = (date) => {
  const now = new Date();
  const diff = now - new Date(date);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? 's' : ''} ago`;
  return `${Math.floor(days / 365)} year${Math.floor(days / 365) > 1 ? 's' : ''} ago`;
};

module.exports = {
  getComplaints,
  getComplaint,
  createComplaint,
  updateComplaint,
  deleteComplaint,
  upvoteComplaint,
  addComplaintUpdate
};
