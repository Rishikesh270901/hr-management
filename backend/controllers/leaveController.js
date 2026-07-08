const Leave = require('../models/Leave');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const { leaveAppliedEmail, leaveReviewedEmail } = require('../utils/emailTemplates');

// @route POST /api/leaves  (any authenticated employee)
exports.applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ message: 'startDate cannot be after endDate' });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      startDate,
      endDate,
      reason,
    });

    // Notify all admins/managers so someone can review it
    const reviewers = await User.find({ role: { $in: ['admin', 'manager'] }, isActive: true }).select('email');
    const html = leaveAppliedEmail({ employeeName: req.user.name, leaveType, startDate, endDate, reason });
    reviewers.forEach((reviewer) => {
      sendEmail({ to: reviewer.email, subject: `New leave request from ${req.user.name}`, html });
    });

    res.status(201).json(leave);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route GET /api/leaves
// Employees see only their own; admin/manager see all (optionally filtered by status).
exports.getLeaves = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (req.user.role === 'employee') {
      filter.employee = req.user._id;
    }
    if (status) filter.status = status;

    const leaves = await Leave.find(filter)
      .populate('employee', 'name email department')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route PUT /api/leaves/:id/review  (admin/manager only)
exports.reviewLeave = async (req, res) => {
  try {
    const { status, reviewComment } = req.body; // status: 'approved' | 'rejected'

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
    }

    const leave = await Leave.findById(req.params.id).populate('employee', 'name email');
    if (!leave) return res.status(404).json({ message: 'Leave request not found' });

    leave.status = status;
    leave.reviewComment = reviewComment || '';
    leave.reviewedBy = req.user._id;
    await leave.save();

    sendEmail({
      to: leave.employee.email,
      subject: `Your leave request was ${status}`,
      html: leaveReviewedEmail({
        employeeName: leave.employee.name,
        status,
        leaveType: leave.leaveType,
        startDate: leave.startDate,
        endDate: leave.endDate,
        reviewComment: leave.reviewComment,
      }),
    });

    res.json(leave);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
