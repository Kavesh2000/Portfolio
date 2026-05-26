import React from 'react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  return (
    <div style={{ padding: 24 }}>
      <h1>Admin Dashboard</h1>
      <p>Manage all intranet content from here.</p>
      <ul>
        <li><Link to="/admin/employee-directory">Employee Directory</Link></li>
        <li><Link to="/admin/announcements">Announcements</Link></li>
        <li><Link to="/admin/events">Events</Link></li>
        <li><Link to="/admin/documents">Documents</Link></li>
        <li><Link to="/admin/departments">Departments</Link></li>
        <li><Link to="/admin/quick-links">Quick Links</Link></li>
        <li><Link to="/admin/policies-documents">Policies/Documents</Link></li>
        <li><Link to="/admin/news">News</Link></li>
        <li><Link to="/admin/birthdays">Birthdays</Link></li>
        <li><Link to="/admin/leave-hr-notices">Leave/HR Notices</Link></li>
        <li><Link to="/admin/downloads-forms">Downloads/Forms</Link></li>
        <li><Link to="/admin/org-chart-onboarding">Org Chart / Onboarding</Link></li>
      </ul>
    </div>
  );
};

export default AdminDashboard;
