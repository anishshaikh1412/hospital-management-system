import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layout/DashboardLayout";
import DoctorDashboard from "../pages/Dashboard/Doctor/DoctorDashboard";
import Profile from "../pages/Dashboard/Common/ProfileTab";
import IssueTab from "../pages/Dashboard/Common/IssueTab";
import PatientTab from "../pages/Dashboard/Common/PatientTab";
import PatientProfile from "../pages/Dashboard/Common/PatientTab/PatientProfile";

const DoctorRoutes = () => {
    return (
        <Routes>
            <Route
                path="/*"
                element={
                    <ProtectedRoute allowedRoles={["doctor"]}>
                        <DashboardLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<DoctorDashboard />} />
                <Route path="dashboard/home" element={<DoctorDashboard />} />
                <Route path="dashboard/appointments" element={<div>Manage Appointments</div>} />
                <Route path="dashboard/patients" element={<PatientTab />} />
                <Route path="dashboard/patients/profile/:id" element={<PatientProfile />} />
                <Route path="dashboard/prescriptions" element={<div>Manage Prescriptions</div>} />
                <Route path="dashboard/issues" element={<IssueTab />} />
                <Route path="dashboard/profile" element={<Profile/>} />
                <Route path="dashboard/settings" element={<div>Settings</div>} />

                  {/* WildCard Route: Redirect all unmateched route to Home  */}
                <Route path="dashboard/*" element={<DoctorDashboard />} />
            </Route>
        </Routes>
    );
};

export default DoctorRoutes;
