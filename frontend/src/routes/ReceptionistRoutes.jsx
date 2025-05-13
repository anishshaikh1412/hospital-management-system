import { Route, Routes } from "react-router-dom";

import DashboardLayout from "../layout/DashboardLayout";
import IssueTab from "../pages/Dashboard/Common/IssueTab";
import PatientTab from "../pages/Dashboard/Common/PatientTab";
import PatientProfile from "../pages/Dashboard/Common/PatientTab/PatientProfile";
import PaymentTab from "../pages/Dashboard/Common/PaymentTab";
import PaymentPatientProfile from "../pages/Dashboard/Common/PaymentTab/PaymentPatientProfile";
import Profile from "../pages/Dashboard/Common/ProfileTab";
import DoctorTab from "../pages/Dashboard/Receptionist/DoctorTab";
import ReceptionistDashboard from "../pages/Dashboard/Receptionist/ReceptionistDashboard";

import ProtectedRoute from "./ProtectedRoute";

const ReceptionistRoutes = () => {
    return (
        <Routes>
            <Route
                path="/*"
                element={
                    <ProtectedRoute allowedRoles={["receptionist"]}>
                        <DashboardLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<ReceptionistDashboard />} />
                <Route path="dashboard/home" element={<ReceptionistDashboard />} />
                <Route path="dashboard/patients" element={<PatientTab />} />
                <Route path="dashboard/patients/profile/:id" element={<PatientProfile />} />
                <Route path="dashboard/medical-records" element={<div>Manage Medical Records</div>} />
                <Route path="dashboard/payments" element={<PaymentTab/> } />
                <Route path="dashboard/payments/profile/:id" element={<PaymentPatientProfile />} />                
                <Route path="dashboard/doctors" element={<DoctorTab />} />            
                {/* <Route path="dashboard/notifications" element={<div>Manage Notifications</div>} /> */}
                <Route path="dashboard/issues" element={<IssueTab />} />
                <Route path="dashboard/profile" element={<Profile/>} />
                <Route path="dashboard/settings" element={<div>Manage Settings</div>} />

                  {/* WildCard Route: Redirect all unmateched route to Home  */}
                <Route path="dashboard/*" element={<ReceptionistDashboard />} />
            </Route>
        </Routes>
    );
};

export default ReceptionistRoutes;
