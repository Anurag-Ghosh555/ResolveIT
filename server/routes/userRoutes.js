const express = require('express');
const { body } = require('express-validator');
const {
  getUserProfile,
  updateUserProfile,
  getUserComplaints,
  getUserNotifications,
  markNotificationAsRead
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes are protected (require authentication)
router.use(protect);

// User Profile Routes
router.get('/profile', getUserProfile);                    // GET /api/users/profile
router.put('/profile', 
  upload.single('avatar'),
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),
    
    body('phone')
      .optional()
      .matches(/^[+]?[\d\s\-\(\)]{10,15}$/)
      .withMessage('Please provide a valid phone number')
  ],
  updateUserProfile
);                                                         // PUT /api/users/profile

// User Complaints
router.get('/complaints', getUserComplaints);              // GET /api/users/complaints

// User Notifications
router.get('/notifications', getUserNotifications);        // GET /api/users/notifications
router.put('/notifications/:id/read', markNotificationAsRead); // PUT /api/users/notifications/:id/read

module.exports = router;
