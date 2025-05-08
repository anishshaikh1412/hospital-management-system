/* eslint-disable no-unused-vars */
import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Contact from "../pages/Contact";
import Services from "../pages/Services";
import Doctors from "../pages/Doctors/Doctors";
import DoctorDetails from "../pages/Doctors/DoctorDetails";

import Login from "../pages/Auth/Login";
import SignUp from "../pages/Auth/SignUp";
import ConfirmRegistration from "../pages/Auth/ConfirmRegistration";
import RequestLoginOtp from "../pages/Auth/RequestLoginOtp";
import VerifyLoginOtp from "../pages/Auth/VerifyLoginOtp";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import ResetPassword from "../pages/Auth/ResetPassword";
import VerifyResetPasswordOtp from "../pages/Auth/VerifyResetPasswordOtp";
import AdminRoutes from "./AdminRoutes";
import DoctorRoutes from "./DoctorRoutes";
import PharmacistRoutes from "./PharmacistRoutes";
import LabTechnicianRoutes from "./LabTechnicianRoutes";
import ReceptionistRoutes from "./ReceptionistRoutes";

import NotFound from "../pages/404/404";

const Router = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/services" element={<Services />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/doctors/:id" element={<DoctorDetails />} />

            {/* Auth Routes */}
            <Route path="/auth/*" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<SignUp />} />
            <Route path="/auth/confirm-registration" element={<ConfirmRegistration />} />
            <Route path="/auth/login-with-otp" element={<RequestLoginOtp />} />
            <Route path="/auth/verify-login-otp" element={<VerifyLoginOtp />} />
            <Route path="/auth/forgot-password" element={<ForgotPassword />} />
            <Route path="/auth/verify-reset-password-otp" element={<VerifyResetPasswordOtp />} />
            <Route path="/auth/reset-password" element={<ResetPassword />} />

            {/* Role-Based Routes */}          
            <Route path="/admin/*" element={<AdminRoutes />} />
            <Route path="/doctor/*" element={<DoctorRoutes />} />
            <Route path="/pharmacist/*" element={<PharmacistRoutes />} />
            <Route path="/lab-technician/*" element={<LabTechnicianRoutes />} />
            <Route path="/receptionist/*" element={<ReceptionistRoutes />} />

            {/* {/* WildCard Route: Redirect all unmateched route to home  */}
            <Route path="/" element={<Home />} /> 

            {/* 404 Page */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default Router;