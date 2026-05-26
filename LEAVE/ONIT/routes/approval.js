const express = require('express');
const router = express.Router();
const { processApprovalToken } = require('../services/approvalService');

// GET /api/leave/approve?token=...&action=approve|reject
router.get('/approve', async (req, res) => {
  const { token, action } = req.query;
  if (!token || !['approve', 'reject'].includes(action)) {
    return res.status(400).send('Invalid approval link.');
  }
  const result = await processApprovalToken(token, action);
  if (result.error) {
    return res.status(400).send(result.error);
  }
  res.send(`Leave request has been ${action}d successfully.`);
});

module.exports = router;
