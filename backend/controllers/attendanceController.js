const Attendance = require('../models/Attendance');

const todayStr = () => new Date().toISOString().split('T')[0];

// @route POST /api/attendance/checkin
exports.checkIn = async (req, res) => {
  try {
    const date = todayStr();
    let record = await Attendance.findOne({ employee: req.user._id, date });

    if (record && record.checkIn) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    if (!record) {
      record = await Attendance.create({ employee: req.user._id, date, checkIn: new Date() });
    } else {
      record.checkIn = new Date();
      await record.save();
    }

    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/attendance/checkout
exports.checkOut = async (req, res) => {
  try {
    const date = todayStr();
    const record = await Attendance.findOne({ employee: req.user._id, date });

    if (!record || !record.checkIn) {
      return res.status(400).json({ message: 'You must check in before checking out' });
    }
    if (record.checkOut) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    record.checkOut = new Date();
    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route GET /api/attendance
// Employees see their own history; admin/manager can pass ?employee=<id> or see all.
exports.getAttendance = async (req, res) => {
  try {
    const { employee, from, to } = req.query;
    const filter = {};

    if (req.user.role === 'employee') {
      filter.employee = req.user._id;
    } else if (employee) {
      filter.employee = employee;
    }

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }

    const records = await Attendance.find(filter)
      .populate('employee', 'name email department')
      .sort({ date: -1 });

    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
