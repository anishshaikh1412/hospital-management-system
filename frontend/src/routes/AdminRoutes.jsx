import { Route, Routes } from 'react-router-dom';

import DashboardLayout from '../layout/DashboardLayout';
import AdminDashboard from '../pages/Dashboard/Admin/AdminDashboard';
import Settings from '../pages/Dashboard/Admin/Settings';
import UserManagement from '../pages/Dashboard/Admin/UserManagement';
import UserProfile from '../pages/Dashboard/Admin/UserManagement/Components/UserProfile';
import InventoryTab from '../pages/Dashboard/Common/InventoryTab';
import InventoryItemDetails from '../pages/Dashboard/Common/InventoryTab/InventoryItemDetails';
import InventoryLowStock from '../pages/Dashboard/Common/InventoryTab/InventoryLowStock';
import InventoryStats from '../pages/Dashboard/Common/InventoryTab/InventoryStats';
import IssueTab from '../pages/Dashboard/Common/IssueTab';
import PatientTab from '../pages/Dashboard/Common/PatientTab';
import PatientProfile from '../pages/Dashboard/Common/PatientTab/PatientProfile';
import PaymentTab from '../pages/Dashboard/Common/PaymentTab';
import PaymentPatientProfile from '../pages/Dashboard/Common/PaymentTab/PaymentPatientProfile';
import PaymentStats from '../pages/Dashboard/Common/PaymentTab/PaymentStats';
import Profile from '../pages/Dashboard/Common/ProfileTab';
import ProtectedRoute from './ProtectedRoute';

const AdminRoutes = () => {
  return (
    <Routes>
      <Route
        path="/*"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="dashboard/home" element={<AdminDashboard />} />
        <Route path="dashboard/users" element={<UserManagement />} />
        <Route path="dashboard/user/:id" element={<UserProfile />} />
        <Route path="dashboard/payments" element={<PaymentTab />} />
        <Route path="dashboard/payments/profile/:id" element={<PaymentPatientProfile />} />
        <Route path="dashboard/payments/stats" element={<PaymentStats />} />
        <Route path="dashboard/inventory" element={<InventoryTab />} />
        <Route path="dashboard/inventory/:id" element={<InventoryItemDetails />} />
        <Route path="dashboard/inventory/stats" element={<InventoryStats />} />
        <Route path="dashboard/inventory/low-stock" element={<InventoryLowStock />} />
        <Route path="dashboard/patients" element={<PatientTab />} />
        <Route path="dashboard/patients/:id" element={<PatientProfile />} />
        <Route path="dashboard/expenses" element={<div>Manage Expenses</div>} />
        {/* <Route path="dashboard/notifications" element={<div>Manage notifications</div>} /> */}
        <Route path="dashboard/issues" element={<IssueTab />} />
        <Route path="dashboard/profile" element={<Profile />} />
        <Route path="dashboard/settings" element={<Settings />} />

        {/* WildCard Route: Redirect all unmatched route to Home  */}
        <Route path="dashboard/*" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;
