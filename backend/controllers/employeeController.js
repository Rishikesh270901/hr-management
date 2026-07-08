const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const { welcomeEmail } = require('../utils/emailTemplates');

// @route GET /api/employees
// Admin/Manager: list all employees. Supports simple search & department filter.
exports.getEmployees = async (req, res) => {
  try {
    const { search, department } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) filter.department = department;

    const employees = await User.find(filter).populate('manager', 'name email').sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route GET /api/employees/:id
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id).populate('manager', 'name email');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/employees  (admin only)
exports.createEmployee = async (req, res) => {
  try {
    const { name, email, password, role, department, designation, phone, manager } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const tempPassword = password || 'Welcome@123'; // default password, employee should change it

    const employee = await User.create({
      name,
      email,
      password: tempPassword,
      role: role || 'employee',
      department,
      designation,
      phone,
      manager: manager || null,
    });

    sendEmail({
      to: employee.email,
      subject: 'Your Presidio People account has been created',
      html: welcomeEmail({ name: employee.name, email: employee.email, tempPassword }),
    });

    res.status(201).json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route PUT /api/employees/:id  (admin/manager, or self for limited fields)
exports.updateEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const isSelf = req.user._id.toString() === employee._id.toString();
    const isAdmin = req.user.role === 'admin';

    // Employees may only update their own contact info; admins can update everything.
    const allowedForSelf = ['phone', 'name'];
    const allowedForAdmin = ['name', 'email', 'department', 'designation', 'phone', 'role', 'manager', 'isActive'];

    const fields = isAdmin ? allowedForAdmin : isSelf ? allowedForSelf : [];
    if (fields.length === 0) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }

    fields.forEach((field) => {
      if (req.body[field] !== undefined) employee[field] = req.body[field];
    });

    await employee.save();
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route DELETE /api/employees/:id (admin only) - soft delete via isActive
exports.deactivateEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    employee.isActive = false;
    await employee.save();
    res.json({ message: 'Employee deactivated', employee });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
