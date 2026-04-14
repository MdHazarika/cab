const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
  getActiveRides,
  getRecentRides,
  getDriverPerformance,
  getPendingDriverApprovals,
  approveDriver,
  getSupportTickets,
  respondToTicket,
  getDashboardStats
} = require('../controllers/managingTeamController');

router.get('/active-rides', auth, authorize('admin'), getActiveRides);
router.get('/recent-rides', auth, authorize('admin'), getRecentRides);
router.get('/driver-performance', auth, authorize('admin'), getDriverPerformance);
router.get('/pending-approvals', auth, authorize('admin'), getPendingDriverApprovals);
router.put('/drivers/:driver_id/approve', auth, authorize('admin'), approveDriver);
router.get('/support-tickets', auth, authorize('admin'), getSupportTickets);
router.put('/support-tickets/:ticket_id/respond', auth, authorize('admin'), respondToTicket);
router.get('/dashboard-stats', auth, authorize('admin'), getDashboardStats);

module.exports = router;
