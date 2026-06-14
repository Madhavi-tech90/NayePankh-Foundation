const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const volunteerController = require('../controllers/volunteerController');
const { verifyToken, isAdmin, isStaffOrAdmin, checkActive } = require('../middleware/authMiddleware');

// Create volunteer application (public)
router.post(
  '/',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().notEmpty().withMessage('Phone is required'),
    body('areaOfInterest').isIn(['education', 'healthcare', 'skills', 'community', 'fundraising']).withMessage('Invalid area of interest'),
    body('about').trim().notEmpty().withMessage('About section is required'),
    body('availability').isArray().withMessage('Availability must be an array'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('state').trim().notEmpty().withMessage('State is required'),
    body('pincode').trim().isLength({ min: 5, max: 10 }).withMessage('Valid pincode is required'),
    body('experience').trim().optional(),
    body('skills').isArray().optional()
  ],
  volunteerController.createVolunteer
);

// Get all volunteers (admin/staff only)
router.get(
  '/',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  volunteerController.getAllVolunteers
);

// Get volunteer by ID (admin/staff only)
router.get(
  '/:id',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  volunteerController.getVolunteerById
);

// Approve volunteer (admin/staff only)
router.put(
  '/:id/approve',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  volunteerController.approveVolunteer
);

// Reject volunteer (admin/staff only)
router.put(
  '/:id/reject',
  [
    body('reason').trim().optional()
  ],
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  volunteerController.rejectVolunteer
);

// Update volunteer hours (admin/staff only)
router.put(
  '/:id/hours',
  [
    body('hours').isInt({ min: 1 }).withMessage('Hours must be a positive integer')
  ],
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  volunteerController.updateVolunteerHours
);

// Get volunteer statistics (admin/staff only)
router.get(
  '/stats/overview',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  volunteerController.getVolunteerStats
);

// Delete volunteer (admin only)
router.delete(
  '/:id',
  verifyToken,
  checkActive,
  isAdmin,
  volunteerController.deleteVolunteer
);

module.exports = router;
