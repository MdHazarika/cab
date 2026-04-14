const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
  driverSignup,
  getDriverProfile,
  updateLocation,
  goOnline,
  goOffline,
  acceptRide,
  rejectRide,
  startRide,
  completeRide,
  getActiveRide,
  getRideHistory,
  getEarnings,
  getWalletBalance
} = require('../controllers/driverController');

router.post('/signup', auth, authorize('customer'), driverSignup);
router.get('/profile', auth, authorize('customer'), getDriverProfile);
router.put('/location', auth, authorize('customer'), updateLocation);
router.put('/online', auth, authorize('customer'), goOnline);
router.put('/offline', auth, authorize('customer'), goOffline);
router.post('/accept-ride', auth, authorize('customer'), acceptRide);
router.post('/reject-ride', auth, authorize('customer'), rejectRide);
router.post('/start-ride', auth, authorize('customer'), startRide);
router.post('/complete-ride', auth, authorize('customer'), completeRide);
router.get('/active-ride', auth, authorize('customer'), getActiveRide);
router.get('/rides', auth, authorize('customer'), getRideHistory);
router.get('/earnings', auth, authorize('customer'), getEarnings);
router.get('/wallet', auth, authorize('customer'), getWalletBalance);

module.exports = router;
