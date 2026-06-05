const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  getAllUsers,
  getAllComplaints,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  assignComplaint,
  bulkUpdateComplaints
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin', 'department_head'));

// Dashboard & Analytics
router.get('/dashboard', getDashboardStats);               // GET /api/admin/dashboard

// User Management
router.get('/users', getAllUsers);                         // GET /api/admin/users

// Complaint Management  
router.get('/complaints', getAllComplaints);               // GET /api/admin/complaints
router.put('/complaints/:id/assign',
  [
    body('assignedTo')
      .notEmpty()
      .withMessage('Department assignment is required')
  ],
  assignComplaint
);                                                         // PUT /api/admin/complaints/:id/assign

router.put('/complaints/bulk',
  [
    body('complaintIds')
      .isArray()
      .withMessage('Complaint IDs must be an array'),
    body('action')
      .isIn(['assign', 'status_update', 'priority_update'])
      .withMessage('Invalid bulk action')
  ],
  bulkUpdateComplaints
);                                                         // PUT /api/admin/complaints/bulk

// Department Management
router.get('/departments', getAllDepartments);             // GET /api/admin/departments
router.post('/departments',
  [
    body('name')
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage('Department name must be between 3 and 100 characters'),
    
    body('code')
      .trim()
      .isLength({ min: 3, max: 10 })
      .isAlphanumeric()
      .withMessage('Department code must be 3-10 alphanumeric characters'),
    
    body('contactInfo.email')
      .isEmail()
      .withMessage('Valid email is required'),
    
    body('contactInfo.phone')
      .matches(/^[+]?[\d\s\-\(\)]{10,15}$/)
      .withMessage('Valid phone number is required')
  ],
  createDepartment
);                                                         // POST /api/admin/departments

router.put('/departments/:id', updateDepartment);          // PUT /api/admin/departments/:id

module.exports = router;
