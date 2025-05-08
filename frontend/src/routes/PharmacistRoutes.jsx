import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layout/DashboardLayout";
import PharmacistDashboard from "../pages/Dashboard/Pharmacist/PharmacistDashboard";
import Profile from "../pages/Dashboard/Common/ProfileTab";
import IssueTab from "../pages/Dashboard/Common/IssueTab";
import PatientTab from "../pages/Dashboard/Common/PatientTab";
import PatientProfile from "../pages/Dashboard/Common/PatientTab/PatientProfile";
import InventoryTab from "../pages/Dashboard/Common/InventoryTab";

const AdminRoutes = () => {
    return (
        <Routes>
            <Route
                path="/*"
                element={
                    <ProtectedRoute allowedRoles={["pharmacist"]}>
                        <DashboardLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<PharmacistDashboard />} />
                <Route path="dashboard/home" element={<PharmacistDashboard />} />               
                <Route path="dashboard/patients" element={<PatientTab />} />
                <Route path="dashboard/patients/profile/:id" element={<PatientProfile />} />

                <Route path="dashboard/inventory" element={<InventoryTab />} />
                <Route path="dashboard/prescriptions" element={<div>Manage prescriptions</div>} />
                {/* <Route path="dashboard/notifications" element={<div>Manage Notifications</div>} /> */}
                <Route path="dashboard/issues" element={<IssueTab />} />               
                <Route path="dashboard/profile" element={<Profile/>} />
                <Route path="dashboard/settings" element={<div>Settings</div>} />

                  {/* WildCard Route: Redirect all unmateched route to Home  */}
                <Route path="dashboard/*" element={<PharmacistDashboard />} />
            </Route>
        </Routes>
    );
};

export default AdminRoutes;
