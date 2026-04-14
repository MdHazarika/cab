const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
  bookRide,
  getRideHistory,
  getActiveRide,
  cancelRide,
  rateRide,
  saveAddress,
  getSavedAddresses,
  deleteSavedAddress,
  getWalletBalance,
  addMoneyToWallet,
  createSupportTicket,
  getSupportTickets
} = require('../controllers/customerController');

router.post('/ride', auth, authorize('customer'), bookRide);
router.get('/rides', auth, authorize('customer'), getRideHistory);
router.get('/active-ride', auth, authorize('customer'), getActiveRide);
router.post('/cancel-ride', auth, authorize('customer'), cancelRide);
router.post('/rate-ride', auth, authorize('customer'), rateRide);
router.post('/save-address', auth, authorize('customer'), saveAddress);
router.get('/saved-addresses', auth, authorize('customer'), getSavedAddresses);
router.delete('/saved-addresses/:id', auth, authorize('customer'), deleteSavedAddress);
router.get('/wallet', auth, authorize('customer'), getWalletBalance);
router.post('/wallet/add', auth, authorize('customer'), addMoneyToWallet);
router.post('/support-ticket', auth, authorize('customer'), createSupportTicket);
router.get('/support-tickets', auth, authorize('customer'), getSupportTickets);

module.exports = router;
