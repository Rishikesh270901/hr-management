const express = require('express');
const router = express.Router();
const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deactivateEmployee,
} = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('admin', 'manager'), getEmployees);
router.post('/', authorize('admin'), createEmployee);
router.get('/:id', getEmployeeById); // any authenticated user can view a profile
router.put('/:id', updateEmployee); // permission logic handled inside controller
router.delete('/:id', authorize('admin'), deactivateEmployee);

module.exports = router;
