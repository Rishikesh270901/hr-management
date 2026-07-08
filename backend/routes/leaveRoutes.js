const express = require('express');
const router = express.Router();
const { applyLeave, getLeaves, reviewLeave } = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', applyLeave);
router.get('/', getLeaves);
router.put('/:id/review', authorize('admin', 'manager'), reviewLeave);

module.exports = router;
