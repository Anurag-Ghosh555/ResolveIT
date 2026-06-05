const express = require('express');
const { body, param, query } = require('express-validator');
const {
  createComplaint,
  getComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
  upvoteComplaint,
  addComplaintUpdate
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Validation rules
const complaintValidation = [
  body('title')
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage('Title must be between 10 and 200 characters'),
  
  body('description')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Description must be between 20 and 2000 characters'),
  
  body('category')
    .isIn(['roads', 'water', 'electricity', 'sanitation', 'safety', 'other'])
    .withMessage('Invalid category'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid priority'),
  
  body('location.address')
    .trim()
    .notEmpty()
    .withMessage('Address is required'),
  
  body('location.city')
    .trim()
    .notEmpty()
    .withMessage('City is required')
];

// Routes

// Public routes (no authentication required)
router.get('/', getComplaints);                    // GET /api/complaints
router.get('/:id', getComplaint);                  // GET /api/complaints/:id

// Protected routes (authentication required)
router.post('/', 
  protect, 
  upload.array('images', 5), 
  complaintValidation, 
  createComplaint
);                                                 // POST /api/complaints

router.put('/:id', 
  protect, 
  complaintValidation, 
  updateComplaint
);                                                 // PUT /api/complaints/:id

router.delete('/:id', 
  protect, 
  deleteComplaint
);                                                 // DELETE /api/complaints/:id

router.post('/:id/upvote', 
  protect, 
  upvoteComplaint
);                                                 // POST /api/complaints/:id/upvote

router.post('/:id/updates', 
  protect,
  authorize('admin', 'department_head', 'official'),
  [
    body('message')
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Update message must be between 10 and 500 characters')
  ],
  addComplaintUpdate
);                                                 // POST /api/complaints/:id/updates

// Admin/Official only routes
router.put('/:id/assign',
  protect,
  authorize('admin', 'department_head'),
  updateComplaint
);                                                 // PUT /api/complaints/:id/assign

router.put('/:id/status',
  protect,
  authorize('admin', 'department_head', 'official'),
  [
    body('status')
      .isIn(['pending', 'in_progress', 'resolved', 'rejected', 'closed'])
      .withMessage('Invalid status')
  ],
  updateComplaint
);                                                 // PUT /api/complaints/:id/status

module.exports = router;
