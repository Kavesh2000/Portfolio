const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { ensureAuthenticated, ensureRole } = require('../middleware/auth');

router.use(ensureAuthenticated, ensureRole('Admin'));

router.get('/dashboard', adminController.getDashboard);

router.get('/employees', adminController.getEmployees);
router.post('/employees', adminController.addEmployee);
router.put('/employees/:id', adminController.editEmployee);
router.delete('/employees/:id', adminController.deleteEmployee);
router.post('/employees/:id/reset-password', adminController.resetPassword);
router.post('/employees/:id/leave-balances', adminController.setLeaveBalances);
router.put('/employees/:id/leave-balances', adminController.setLeaveBalances);

router.get('/leave-requests', adminController.getAllLeaves);
router.post('/leave-requests/:id/decision', adminController.updateLeaveStatus);

router.get('/invalid-leaves', adminController.getInvalidLeaves);
router.delete('/invalid-leaves', adminController.deleteInvalidLeaves);
router.get('/audit-logs', adminController.getAuditLogs);

module.exports = router;
