import { Route, Routes } from 'react-router-dom';

import DashboardLayout from '../layout/DashboardLayout';
import IssueTab from '../pages/Dashboard/Common/IssueTab';
import PatientTab from '../pages/Dashboard/Common/PatientTab';
import PatientProfile from '../pages/Dashboard/Common/PatientTab/PatientProfile';
import ProductTab from '../pages/Dashboard/Common/ProductTab';
import AddItem from '../pages/Dashboard/Common/ProductTab/AddItem';
import ProductDashboard from '../pages/Dashboard/Common/ProductTab/ProductDashboard';
import ProductDetails from '../pages/Dashboard/Common/ProductTab/ProductDetails';
import Profile from '../pages/Dashboard/Common/ProfileTab';
import PharmacistDashboard from '../pages/Dashboard/Pharmacist/PharmacistDashboard';
import PrescriptionsTab from '../pages/Dashboard/Pharmacist/PrescriptionsTab';
import ProtectedRoute from './ProtectedRoute';

const AdminRoutes = () => {
  return (
    <Routes>
      <Route
        path="/*"
        element={
          <ProtectedRoute allowedRoles={['pharmacist']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<PharmacistDashboard />} />
        <Route path="dashboard/home" element={<PharmacistDashboard />} />
        <Route path="dashboard/patients" element={<PatientTab />} />
        <Route path="dashboard/patients/:id" element={<PatientProfile />} />

        <Route path="dashboard/products" element={<ProductTab />} />
        <Route path="dashboard/products/add" element={<AddItem />} />
        <Route path="dashboard/products/stats" element={<ProductDashboard />} />
        <Route path="dashboard/products/:id" element={<ProductDetails />} />

        <Route path="dashboard/prescriptions" element={<PrescriptionsTab />} />
        {/* <Route path="dashboard/notifications" element={<div>Manage Notifications</div>} /> */}
        <Route path="dashboard/issues" element={<IssueTab />} />
        <Route path="dashboard/profile" element={<Profile />} />
        <Route path="dashboard/settings" element={<div>Settings</div>} />

        {/* WildCard Route: Redirect all unmatched route to Home  */}
        <Route path="dashboard/*" element={<PharmacistDashboard />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;
