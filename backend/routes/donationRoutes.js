const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const donationController = require('../controllers/donationController');
const { verifyToken, isAdmin, isStaffOrAdmin, checkActive } = require('../middleware/authMiddleware');

// Create donation (public)
router.post(
  '/',
  [
    body('donorName').trim().notEmpty().withMessage('Donor name is required'),
    body('donorEmail').isEmail().withMessage('Valid email is required'),
    body('donorPhone').trim().notEmpty().withMessage('Phone is required'),
    body('amount').isFloat({ min: 100 }).withMessage('Amount must be at least 100'),
    body('paymentMethod').isIn(['credit_card', 'debit_card', 'upi', 'net_banking', 'bank_transfer']).withMessage('Invalid payment method'),
    body('message').trim().optional(),
    body('donationType').isIn(['one-time', 'monthly', 'annual']).optional(),
    body('newsletter').isBoolean().optional(),
    body('dedicatedTo').trim().optional()
  ],
  donationController.createDonation
);

// Get all donations (admin/staff only)
router.get(
  '/',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  donationController.getAllDonations
);

// Get donation by ID (admin/staff only)
router.get(
  '/:id',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  donationController.getDonationById
);

// Update donation status (admin only)
router.put(
  '/:id/status',
  [
    body('status').isIn(['pending', 'completed', 'failed', 'refunded']).withMessage('Invalid status'),
    body('transactionId').trim().optional()
  ],
  verifyToken,
  checkActive,
  isAdmin,
  donationController.updateDonationStatus
);

// Get donation statistics (admin/staff only)
router.get(
  '/stats/overview',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  donationController.getDonationStats
);

// Delete donation (admin only)
router.delete(
  '/:id',
  verifyToken,
  checkActive,
  isAdmin,
  donationController.deleteDonation
);

module.exports = router;
