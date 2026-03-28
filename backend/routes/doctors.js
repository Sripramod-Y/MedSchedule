const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDoctors, getDoctor, getMyProfile, updateMyProfile,
  getMyAppointments, getAvailableSlots
} = require('../controllers/doctorController');

router.get('/', getDoctors);
router.get('/profile/me', protect, authorize('doctor'), getMyProfile);
router.put('/profile/me', protect, authorize('doctor'), updateMyProfile);
router.get('/appointments/me', protect, authorize('doctor'), getMyAppointments);
router.get('/:id/slots', getAvailableSlots);
router.get('/:id', getDoctor);

module.exports = router;
