const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
  getAllUsers,
  getAllDrivers,
  approveDriver,
  rejectDriver,
  getAllRides,
  getPricingSettings,
  updatePricingSettings,
  createCoupon,
  getAllCoupons,
  updateCoupon,
  getDashboardStats,
  getSupportTickets,
  respondToTicket
} = require('../controllers/adminController');

router.get('/users', auth, authorize('admin'), getAllUsers);
router.get('/drivers', auth, authorize('admin'), getAllDrivers);
router.put('/drivers/:driver_id/approve', auth, authorize('admin'), approveDriver);
router.put('/drivers/:driver_id/reject', auth, authorize('admin'), rejectDriver);
router.get('/rides', auth, authorize('admin'), getAllRides);
router.get('/pricing', auth, authorize('admin'), getPricingSettings);
router.put('/pricing', auth, authorize('admin'), updatePricingSettings);
router.post('/coupons', auth, authorize('admin'), createCoupon);
router.get('/coupons', auth, authorize('admin'), getAllCoupons);
router.put('/coupons/:coupon_id', auth, authorize('admin'), updateCoupon);
router.get('/dashboard-stats', auth, authorize('admin'), getDashboardStats);
router.get('/support-tickets', auth, authorize('admin'), getSupportTickets);
router.put('/support-tickets/:ticket_id/respond', auth, authorize('admin'), respondToTicket);

module.exports = router;
