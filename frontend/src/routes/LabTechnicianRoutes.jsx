import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layout/DashboardLayout";
import LabTechnicianDashboard from "../pages/Dashboard/LabTechnician/LabTechnicianDashboard";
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
                    <ProtectedRoute allowedRoles={["labtechnician"]}>
                        <DashboardLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<LabTechnicianDashboard />} />
                <Route path="dashboard/home" element={<LabTechnicianDashboard />} />
                <Route path="dashboard/patients" element={<PatientTab />} />
                <Route path="dashboard/patients/profile/:id" element={<PatientProfile />} />
                <Route path="dashboard/tests" element={<div>Manage Tests</div>} />               
                <Route path="dashboard/inventory" element={<InventoryTab />} />               
                {/* <Route path="dashboard/notifications" element={<div>Manage Notifications</div>} /> */}
                <Route path="dashboard/issues" element={<IssueTab />} />
                <Route path="dashboard/profile" element={<Profile/>} />
                <Route path="dashboard/settings" element={<div>Settings</div>} />

                
                {/* WildCard Route: Redirect all unmateched route to Home  */}
                <Route path="dashboard/*" element={<LabTechnicianDashboard />} />
            </Route>
        </Routes>
    );
};

export default AdminRoutes;
