const express = require('express');
const router = express.Router();
const hodController = require('../controllers/hodController');
const { ensureAuthenticated, ensureRole } = require('../middleware/auth');

router.use(ensureAuthenticated, ensureRole('HOD'));

router.get('/dashboard', hodController.getDashboard);
router.get('/ict-employees', hodController.getIctEmployees);
router.get('/leave-requests', hodController.getLeaves);
router.post('/leave-requests/:id/decision', hodController.updateLeaveStatus);

module.exports = router;
