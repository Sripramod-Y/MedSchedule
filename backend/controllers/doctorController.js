const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// GET /api/doctors - All active doctors (public)
exports.getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true }).populate('user', 'name email phone');
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/doctors/:id - Single doctor (public)
exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/doctors/profile/me - Doctor's own profile
exports.getMyProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name email phone');
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/doctors/profile/me - Update doctor profile
exports.updateMyProfile = async (req, res) => {
  try {
    const { specialization, experience, availableDays, availableTimeStart, availableTimeEnd, slotDuration, fee, bio } = req.body;
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { specialization, experience, availableDays, availableTimeStart, availableTimeEnd, slotDuration, fee, bio },
      { new: true, runValidators: true }
    ).populate('user', 'name email phone');
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/doctors/appointments/me - Doctor's appointments
exports.getMyAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

    const { status, from, to } = req.query;
    const filter = { doctor: doctor._id };
    if (status) filter.status = status;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email phone')
      .sort({ date: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/doctors/:id/slots?date=YYYY-MM-DD - Available time slots
exports.getAvailableSlots = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const dateStr = req.query.date;
    if (!dateStr) return res.status(400).json({ message: 'Date query param required' });

    const date = new Date(dateStr);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

    if (!doctor.availableDays.includes(dayName))
      return res.json({ slots: [], message: 'Doctor not available on this day' });

    // Generate all slots
    const [startH, startM] = doctor.availableTimeStart.split(':').map(Number);
    const [endH, endM] = doctor.availableTimeEnd.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const slots = [];
    for (let m = startMinutes; m < endMinutes; m += doctor.slotDuration) {
      const h = Math.floor(m / 60).toString().padStart(2, '0');
      const min = (m % 60).toString().padStart(2, '0');
      slots.push(`${h}:${min}`);
    }

    // Remove booked slots
    const startOfDay = new Date(dateStr);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(dateStr);
    endOfDay.setHours(23, 59, 59, 999);

    const booked = await Appointment.find({
      doctor: doctor._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'cancelled' },
    }).select('timeSlot');

    const bookedSlots = booked.map(a => a.timeSlot);
    const available = slots.filter(s => !bookedSlots.includes(s));

    res.json({ slots: available });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
