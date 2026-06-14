const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken, isStaffOrAdmin, checkActive } = require('../middleware/authMiddleware');

// Get dashboard overview (admin/staff only)
router.get(
  '/dashboard/overview',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  analyticsController.getDashboardOverview
);

// Get donation analytics (admin/staff only)
router.get(
  '/donations/overview',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  analyticsController.getDonationAnalytics
);

// Get volunteer analytics (admin/staff only)
router.get(
  '/volunteers/overview',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  analyticsController.getVolunteerAnalytics
);

// Get contact analytics (admin/staff only)
router.get(
  '/contacts/overview',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  analyticsController.getContactAnalytics
);

// Get impact report (admin/staff only)
router.get(
  '/report/impact',
  verifyToken,
  checkActive,
  isStaffOrAdmin,
  analyticsController.getImpactReport
);

module.exports = router;
