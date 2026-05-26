const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { ensureAuthenticated, ensureRole } = require('../middleware/auth');

// Configure multer for file uploads
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

router.use(ensureAuthenticated, ensureRole('Employee', 'HR', 'HOD', 'Admin'));

router.get('/dashboard', employeeController.getDashboard);
router.post('/leave-requests', upload.single('attachment'), employeeController.applyLeave);
router.get('/leave-history', employeeController.getLeaveHistory);

module.exports = router;
