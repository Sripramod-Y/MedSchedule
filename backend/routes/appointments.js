const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  bookAppointment, getMyAppointments, cancelAppointment, updateStatus
} = require('../controllers/appointmentController');

router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/me', protect, authorize('patient'), getMyAppointments);
router.patch('/:id/cancel', protect, authorize('patient'), cancelAppointment);
router.patch('/:id/status', protect, authorize('doctor'), updateStatus);

module.exports = router;
