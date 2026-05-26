const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hrController');
const { ensureAuthenticated, ensureRole } = require('../middleware/auth');

router.use(ensureAuthenticated, ensureRole('HR'));

router.get('/dashboard', hrController.getDashboard);
router.get('/employees', hrController.getEmployees);
router.get('/leave-requests', hrController.getLeaves);
router.post('/leave-requests/:id/decision', hrController.updateLeaveStatus);
router.get('/audit-logs', hrController.getAuditLogs);

module.exports = router;
