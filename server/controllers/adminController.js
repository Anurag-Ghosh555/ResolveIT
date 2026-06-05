const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Notification = require('../models/Notification');
const { validationResult } = require('express-validator');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    // Get current date for time-based queries
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    // Complaint statistics
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'pending' });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'in_progress' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
    const thisMonthComplaints = await Complaint.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    // User statistics
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const thisMonthUsers = await User.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    // Department statistics
    const totalDepartments = await Department.countDocuments({ isActive: true });

    // Category-wise complaint breakdown
    const complaintsByCategory = await Complaint.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          }
        }
      }
    ]);

    // Priority-wise breakdown
    const complaintsByPriority = await Complaint.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    // Recent complaints
    const recentComplaints = await Complaint.find()
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Top performing departments
    const departmentPerformance = await Department.aggregate([
      {
        $lookup: {
          from: 'complaints',
          localField: '_id',
          foreignField: 'assignedTo',
          as: 'complaints'
        }
      },
      {
        $project: {
          name: 1,
          totalComplaints: { $size: '$complaints' },
          resolvedComplaints: {
            $size: {
              $filter: {
                input: '$complaints',
                cond: { $eq: ['$$this.status', 'resolved'] }
              }
            }
          }
        }
      },
      {
        $addFields: {
          resolutionRate: {
            $cond: [
              { $eq: ['$totalComplaints', 0] },
              0,
              { $multiply: [{ $divide: ['$resolvedComplaints', '$totalComplaints'] }, 100] }
            ]
          }
        }
      },
      { $sort: { resolutionRate: -1 } },
      { $limit: 5 }
    ]);

    // Monthly trend data
    const monthlyTrend = await Complaint.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 11, 1) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          complaints: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalComplaints,
          pendingComplaints,
          inProgressComplaints,
          resolvedComplaints,
          thisMonthComplaints,
          totalUsers,
          activeUsers,
          thisMonthUsers,
          totalDepartments,
          resolutionRate: totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0
        },
        charts: {
          complaintsByCategory,
          complaintsByPriority,
          monthlyTrend,
          departmentPerformance
        },
        recentComplaints: recentComplaints.map(complaint => ({
          id: complaint._id,
          title: complaint.title,
          category: complaint.category,
          status: complaint.status,
          priority: complaint.priority,
          reportedBy: complaint.isAnonymous ? 'Anonymous' : complaint.reportedBy?.name,
          assignedTo: complaint.assignedTo?.name,
          createdAt: complaint.createdAt,
          trackingId: complaint.trackingId
        }))
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// @desc    Get all users with filtering
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, isActive } = req.query;
    
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(filter)
      .select('-password')
      .populate('department', 'name code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / parseInt(limit)),
          count: users.length,
          totalDocuments: total
        }
      }
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// @desc    Get all complaints for admin
// @route   GET /api/admin/complaints
// @access  Private (Admin only)
const getAllComplaints = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      category, 
      priority, 
      assignedTo,
      search 
    } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { trackingId: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const complaints = await Complaint.find(filter)
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name code')
      .populate('assignedOfficials', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Complaint.countDocuments(filter);

    res.json({
      success: true,
      data: {
        complaints,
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

// @desc    Get all departments
// @route   GET /api/admin/departments
// @access  Private (Admin only)
const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('head', 'name email')
      .populate('officials.user', 'name email role')
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      data: {
        departments
      }
    });

  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching departments',
      error: error.message
    });
  }
};

// @desc    Create new department
// @route   POST /api/admin/departments
// @access  Private (Admin only)
const createDepartment = async (req, res) => {
  try {
    const department = await Department.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: {
        department
      }
    });

  } catch (error) {
    console.error('Error creating department:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating department',
      error: error.message
    });
  }
};

// @desc    Assign complaint to department
// @route   PUT /api/admin/complaints/:id/assign
// @access  Private (Admin only)
const assignComplaint = async (req, res) => {
  try {
    const { assignedTo, assignedOfficials, estimatedResolutionDate } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    const updates = {
      assignedTo,
      status: 'in_progress'
    };

    if (assignedOfficials) updates.assignedOfficials = assignedOfficials;
    if (estimatedResolutionDate) updates.estimatedResolutionDate = estimatedResolutionDate;

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    ).populate('assignedTo', 'name code');

    // Create notification for complaint owner
    if (!complaint.isAnonymous) {
      await Notification.createComplaintNotification(
        'complaint_assigned',
        complaint.reportedBy,
        updatedComplaint,
        req.user._id
      );
    }

    res.json({
      success: true,
      message: 'Complaint assigned successfully',
      data: {
        complaint: updatedComplaint
      }
    });

  } catch (error) {
    console.error('Error assigning complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Error assigning complaint',
      error: error.message
    });
  }
};

// @desc    Update department details
// @route   PUT /api/admin/departments/:id
// @access  Private (Admin only)
const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department updated successfully',
      data: {
        department
      }
    });
  } catch (error) {
    console.error('Error updating department:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating department',
      error: error.message
    });
  }
};

// @desc    Bulk update complaints
// @route   PUT /api/admin/complaints/bulk
// @access  Private (Admin only)
const bulkUpdateComplaints = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { complaintIds, action, value } = req.body;

    const updates = {};
    if (action === 'status_update') updates.status = value;
    if (action === 'priority_update') updates.priority = value;
    if (action === 'assign') updates.assignedTo = value;

    const result = await Complaint.updateMany(
      { _id: { $in: complaintIds } },
      { $set: updates }
    );

    res.json({
      success: true,
      message: `Bulk update successful. Updated ${result.modifiedCount} complaints.`,
      data: result
    });
  } catch (error) {
    console.error('Error bulk updating complaints:', error);
    res.status(500).json({
      success: false,
      message: 'Error bulk updating complaints',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllComplaints,
  getAllDepartments,
  createDepartment,
  assignComplaint,
  updateDepartment,
  bulkUpdateComplaints
};
