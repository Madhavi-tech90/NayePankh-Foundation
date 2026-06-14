const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const contactController = require('../controllers/contactController');
const { verifyToken, isAdmin, isStaffOrAdmin, checkActive } = require('../middleware/authMiddleware');

// Create contact inquiry (public)
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().notEmpty().withMessage('Message is required')
  ],
  contactController.createContact
);

// Get all contacts (admin/staff only)
router.get(
  '/',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  contactController.getAllContacts
);

// Get contact by ID (admin/staff only)
router.get(
  '/:id',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  contactController.getContactById
);

// Update contact (admin/staff only)
router.put(
  '/:id',
  [
    body('status').isIn(['new', 'in-progress', 'resolved', 'closed']).optional(),
    body('response').trim().optional(),
    body('priority').isIn(['low', 'medium', 'high', 'urgent']).optional(),
    body('assignedTo').trim().optional()
  ],
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  contactController.updateContact
);

// Assign contact to staff (admin only)
router.put(
  '/:id/assign',
  [
    body('assignedTo').trim().notEmpty().withMessage('Assigned user is required')
  ],
  verifyToken,
  checkActive,
  isAdmin,
  contactController.assignContact
);

// Get contact statistics (admin/staff only)
router.get(
  '/stats/overview',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  contactController.getContactStats
);

// Delete contact (admin only)
router.delete(
  '/:id',
  verifyToken,
  checkActive,
  isAdmin,
  contactController.deleteContact
);

module.exports = router;
