import { Route, Routes } from 'react-router-dom';

import DashboardLayout from '../layout/DashboardLayout';
import AdminDashboard from '../pages/Dashboard/Admin/AdminDashboard';
import Settings from '../pages/Dashboard/Admin/Settings';
import UserManagement from '../pages/Dashboard/Admin/UserManagement';
import UserProfile from '../pages/Dashboard/Admin/UserManagement/Components/UserProfile';
import IssueTab from '../pages/Dashboard/Common/IssueTab';
import PatientTab from '../pages/Dashboard/Common/PatientTab';
import PatientProfile from '../pages/Dashboard/Common/PatientTab/PatientProfile';
import PaymentTab from '../pages/Dashboard/Common/PaymentTab';
import PaymentPatientProfile from '../pages/Dashboard/Common/PaymentTab/PaymentPatientProfile';
import PaymentStats from '../pages/Dashboard/Common/PaymentTab/PaymentStats';
import InventoryTab from '../pages/Dashboard/Common/ProductTab';
import AddItem from '../pages/Dashboard/Common/ProductTab/AddItem';
import InventoryStats from '../pages/Dashboard/Common/ProductTab/ProductDashboard';
import ProductDetails from '../pages/Dashboard/Common/ProductTab/ProductDetails';
import Profile from '../pages/Dashboard/Common/ProfileTab';
import PurchaseTab from '../pages/Dashboard/Common/PurchaseTab';
import PurchaseDashboard from '../pages/Dashboard/Common/PurchaseTab/PurchaseDashboard';
import PurchaseProfile from '../pages/Dashboard/Common/PurchaseTab/PurchaseProfile';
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
        <Route path="dashboard/users/:id" element={<UserProfile />} />
        <Route path="dashboard/payments" element={<PaymentTab />} />
        <Route path="dashboard/payments/:id" element={<PaymentPatientProfile />} />
        <Route path="dashboard/purchases" element={<PurchaseTab />} />
        <Route path="dashboard/purchases/:id" element={<PurchaseProfile />} />
        <Route path="dashboard/purchases/dashboard" element={<PurchaseDashboard />} />
        <Route path="dashboard/payments/stats" element={<PaymentStats />} />
        <Route path="dashboard/products" element={<InventoryTab />} />
        <Route path="dashboard/products/:id" element={<ProductDetails />} />
        <Route path="dashboard/products/stats" element={<InventoryStats />} />
        <Route path="dashboard/products/add" element={<AddItem />} />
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
