const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const sendEmail = require('./sendEmail');

// Runs every minute, checks for appointments 1 hour away
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    const windowStart = new Date(oneHourLater.getTime() - 30 * 1000); // 30s window
    const windowEnd = new Date(oneHourLater.getTime() + 30 * 1000);

    const appointments = await Appointment.find({
      date: { $gte: windowStart, $lte: windowEnd },
      status: { $in: ['pending', 'confirmed'] },
      reminderSent: false,
    })
      .populate('patient', 'name email')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    for (const appt of appointments) {
      await sendEmail({
        to: appt.patient.email,
        subject: '⏰ Appointment Reminder - 1 Hour Away',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
            <h2 style="color:#2563eb;">Appointment Reminder</h2>
            <p>Dear <strong>${appt.patient.name}</strong>,</p>
            <p>This is a reminder that you have an appointment scheduled <strong>1 hour from now</strong>.</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;">
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Doctor</td><td style="padding:8px;">Dr. ${appt.doctor.user.name}</td></tr>
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Date & Time</td><td style="padding:8px;">${new Date(appt.date).toLocaleDateString()} at ${appt.timeSlot}</td></tr>
              <tr><td style="padding:8px;background:#f3f4f6;font-weight:bold;">Reason</td><td style="padding:8px;">${appt.reason}</td></tr>
            </table>
            <p>Please arrive 10 minutes early. If you need to cancel, please do so in advance.</p>
            <p style="color:#6b7280;font-size:12px;">— Hospital Appointment System</p>
          </div>
        `,
      });
      appt.reminderSent = true;
      await appt.save();
      console.log(`Reminder sent to ${appt.patient.email}`);
    }
  } catch (err) {
    console.error('Reminder cron error:', err.message);
  }
});

console.log('📧 Appointment reminder cron job started');
