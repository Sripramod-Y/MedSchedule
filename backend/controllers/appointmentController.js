const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const sendEmail = require('../utils/sendEmail');

// POST /api/appointments - Patient books appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, reason } = req.body;

    const doctor = await Doctor.findById(doctorId).populate('user', 'name');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Check slot availability
    const apptDate = new Date(date);
    const startOfDay = new Date(date); startOfDay.setHours(0,0,0,0);
    const endOfDay = new Date(date); endOfDay.setHours(23,59,59,999);

    const existing = await Appointment.findOne({
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existing) return res.status(400).json({ message: 'This slot is already booked' });

    // Build appointment datetime
    const [h, m] = timeSlot.split(':').map(Number);
    apptDate.setHours(h, m, 0, 0);

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date: apptDate,
      timeSlot,
      reason,
    });

    // Confirmation email
    try {
      await sendEmail({
        to: req.user.email,
        subject: '✅ Appointment Confirmed',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
            <h2 style="color:#16a34a;">Appointment Booked!</h2>
            <p>Dear <strong>${req.user.name}</strong>,</p>
            <p>Your appointment has been successfully booked.</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;">
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Doctor</td><td style="padding:8px;">Dr. ${doctor.user.name}</td></tr>
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Specialization</td><td style="padding:8px;">${doctor.specialization}</td></tr>
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Date</td><td style="padding:8px;">${new Date(apptDate).toLocaleDateString()}</td></tr>
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Time</td><td style="padding:8px;">${timeSlot}</td></tr>
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Reason</td><td style="padding:8px;">${reason}</td></tr>
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Fee</td><td style="padding:8px;">₹${doctor.fee}</td></tr>
            </table>
            <p style="color:#6b7280;font-size:12px;">— Hospital Appointment System</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error('Confirmation email failed:', emailErr.message);
    }

    await appointment.populate([
      { path: 'patient', select: 'name email' },
      { path: 'doctor', populate: { path: 'user', select: 'name' } }
    ]);

    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/appointments/me - Patient's appointments
exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort({ date: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/appointments/:id/cancel - Patient cancels
exports.cancelAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    if (appt.patient.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    if (appt.status === 'cancelled')
      return res.status(400).json({ message: 'Already cancelled' });

    appt.status = 'cancelled';
    await appt.save();
    res.json({ message: 'Appointment cancelled', appointment: appt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/appointments/:id/status - Doctor updates status
exports.updateStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const doctor = await Doctor.findOne({ user: req.user._id });
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    if (!doctor || appt.doctor.toString() !== doctor._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    appt.status = status || appt.status;
    if (notes) appt.notes = notes;
    await appt.save();
    res.json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
