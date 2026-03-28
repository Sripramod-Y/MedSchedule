const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStats, getUsers, deleteUser, getAllAppointments, toggleDoctor
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));
router.get('/stats', getStats);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/appointments', getAllAppointments);
router.patch('/doctors/:id/toggle', toggleDoctor);

module.exports = router;
